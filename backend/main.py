from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

import auth
import models
import schemas
from database import Base, engine, get_db
from predictor import predict_machine_health

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Predictive Maintenance API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"status": "online", "message": "Predictive Maintenance API is running"}

@app.get("/db-check")
def db_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"database": "connected", "tables": inspect(engine).get_table_names()}

# --- Module 2: Machine Management ---
@app.post("/machines")
def create_machine(machine: schemas.MachineCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Machine).filter(models.Machine.machine_code == machine.machine_code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Machine code already exists")
    new_machine = models.Machine(**machine.model_dump())
    db.add(new_machine)
    db.commit()
    db.refresh(new_machine)
    return new_machine

@app.get("/machines")
def list_machines(db: Session = Depends(get_db)):
    return db.query(models.Machine).all()

@app.delete("/machines/{machine_id}")
def delete_machine(machine_id: int, db: Session = Depends(get_db)):
    machine = db.query(models.Machine).filter(models.Machine.id == machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not found")
    db.delete(machine)
    db.commit()
    return {"message": f"Machine {machine.machine_code} deleted"}

# --- Modules 3, 4 & 6: Sensor Data, TensorFlow Prediction & Alerts ---
@app.post("/machines/{machine_id}/predict")
def run_prediction(machine_id: int, sensor: schemas.SensorInput, db: Session = Depends(get_db)):
    machine = db.query(models.Machine).filter(models.Machine.id == machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not found")

    # 1. Save sensor reading
    reading = models.SensorReading(machine_id=machine_id, **sensor.model_dump())
    db.add(reading)

    # 2. Run TensorFlow prediction
    result = predict_machine_health(sensor.model_dump())

    # 3. Save prediction & update machine status
    pred = models.Prediction(
        machine_id=machine_id,
        failure_probability=result["failure_probability"],
        health_score=result["health_score"],
        predicted_status=result["predicted_status"],
        faulty_component=result["faulty_component"],
    )
    db.add(pred)
    machine.status = result["predicted_status"]

    # 4. Save any triggered alerts
    for alert_type, severity, message in result["alerts"]:
        db.add(models.Alert(
            machine_id=machine_id,
            alert_type=alert_type,
            severity=severity,
            message=message,
        ))

    db.commit()
    return {
        "machine_id": machine_id,
        "machine_name": machine.name,
        "failure_probability": result["failure_probability"],
        "health_score": result["health_score"],
        "predicted_status": result["predicted_status"],
        "faulty_component": result["faulty_component"],
        "alerts_created": len(result["alerts"]),
    }

@app.get("/machines/{machine_id}/history")
def machine_history(machine_id: int, db: Session = Depends(get_db)):
    readings = (
        db.query(models.SensorReading)
        .filter(models.SensorReading.machine_id == machine_id)
        .order_by(models.SensorReading.recorded_at.desc())
        .limit(20)
        .all()
    )
    predictions = (
        db.query(models.Prediction)
        .filter(models.Prediction.machine_id == machine_id)
        .order_by(models.Prediction.created_at.desc())
        .limit(20)
        .all()
    )
    return {"readings": readings, "predictions": predictions}

@app.get("/alerts")
def list_alerts(db: Session = Depends(get_db)):
    return db.query(models.Alert).order_by(models.Alert.created_at.desc()).all()

# --- Module 1: User Authentication & Roles ---
@app.post("/auth/register")
def register_user(user: schemas.UserRegister, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email is already registered")
    role = user.role if user.role in ("admin", "operator") else "operator"
    new_user = models.User(
        name=user.name,
        email=user.email,
        password_hash=auth.hash_password(user.password),
        role=role,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    token = auth.create_access_token(new_user)
    return {
        "token": token,
        "user": {"id": new_user.id, "name": new_user.name, "email": new_user.email, "role": new_user.role},
    }

@app.post("/auth/login")
def login_user(creds: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == creds.email).first()
    if not user or not auth.verify_password(creds.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = auth.create_access_token(user)
    return {
        "token": token,
        "user": {"id": user.id, "name": user.name, "email": user.email, "role": user.role},
    }

@app.get("/auth/me")
def get_profile(current_user: models.User = Depends(auth.get_current_user)):
    return {"id": current_user.id, "name": current_user.name, "email": current_user.email, "role": current_user.role}
# --- Admin Panel (Role-Protected) ---
def require_admin(current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

@app.get("/admin/stats")
def admin_stats(db: Session = Depends(get_db), _: models.User = Depends(require_admin)):
    return {
        "total_users": db.query(models.User).count(),
        "total_admins": db.query(models.User).filter(models.User.role == "admin").count(),
        "total_machines": db.query(models.Machine).count(),
        "total_predictions": db.query(models.Prediction).count(),
        "active_alerts": db.query(models.Alert).filter(models.Alert.is_resolved == False).count(),
    }

@app.get("/admin/users")
def admin_list_users(db: Session = Depends(get_db), _: models.User = Depends(require_admin)):
    users = db.query(models.User).order_by(models.User.id.asc()).all()
    return [
        {"id": u.id, "name": u.name, "email": u.email, "role": u.role, "created_at": u.created_at}
        for u in users
    ]

@app.patch("/admin/users/{user_id}/role")
def admin_update_role(
    user_id: int,
    payload: schemas.RoleUpdate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin),
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot change your own role")
    if payload.role not in ("admin", "operator"):
        raise HTTPException(status_code=400, detail="Role must be 'admin' or 'operator'")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = payload.role
    db.commit()
    return {"id": user.id, "name": user.name, "role": user.role}

@app.delete("/admin/users/{user_id}")
def admin_delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin),
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": f"User {user.email} deleted"}
@app.post("/admin/users")
def admin_create_user(
    payload: schemas.UserRegister,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    if db.query(models.User).filter(models.User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
    role = payload.role if payload.role in ("admin", "operator") else "operator"
    new_user = models.User(
        name=payload.name,
        email=payload.email,
        password_hash=auth.hash_password(payload.password),
        role=role,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"id": new_user.id, "name": new_user.name, "email": new_user.email, "role": new_user.role}

@app.patch("/admin/users/{user_id}")
def admin_edit_user(
    user_id: int,
    payload: schemas.AdminUserUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if payload.role not in ("admin", "operator"):
        raise HTTPException(status_code=400, detail="Invalid role")
    user.name = payload.name
    user.email = payload.email
    user.role = payload.role
    db.commit()
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}

@app.patch("/admin/users/{user_id}/password")
def admin_reset_password(
    user_id: int,
    payload: schemas.PasswordReset,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.password_hash = auth.hash_password(payload.new_password)
    db.commit()
    return {"message": "Password reset successfully"}

@app.patch("/machines/{machine_id}")
def update_machine(
    machine_id: int,
    payload: schemas.MachineUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    machine = db.query(models.Machine).filter(models.Machine.id == machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not found")
    machine.name = payload.name
    machine.machine_type = payload.machine_type
    machine.location = payload.location
    machine.status = payload.status
    db.commit()
    db.refresh(machine)
    return machine

@app.patch("/alerts/{alert_id}/resolve")
def resolve_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_resolved = not alert.is_resolved
    db.commit()
    return {"id": alert.id, "is_resolved": alert.is_resolved}

@app.delete("/alerts/resolved")
def clear_resolved_alerts(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    deleted = db.query(models.Alert).filter(models.Alert.is_resolved == True).delete()
    db.commit()
    return {"deleted": deleted}

@app.get("/admin/predictions")
def admin_list_predictions(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    return db.query(models.Prediction).order_by(models.Prediction.created_at.desc()).limit(200).all()
