from pathlib import Path
import joblib
import numpy as np
import tensorflow as tf

ML_DIR = Path(__file__).resolve().parent.parent / "ml"
model = tf.keras.models.load_model(ML_DIR / "failure_model.keras")
scaler = joblib.load(ML_DIR / "scaler.pkl")

def predict_machine_health(data: dict) -> dict:
    features = np.array([[
        data["temperature"],
        data["vibration"],
        data["rpm"],
        data["pressure"],
        data["operating_hours"],
        data["torque"],
        data["machine_load"],
    ]])

    prob = float(model.predict(scaler.transform(features), verbose=0)[0][0])
    health_score = round((1.0 - prob) * 100.0, 2)
    failure_pct = round(prob * 100.0, 2)

    if failure_pct >= 70:
        status = "Critical"
    elif failure_pct >= 35:
        status = "Warning"
    else:
        status = "Healthy"

    # Pick the component to highlight in Three.js 3D view
    faulty_component = "None"
    alerts = []

    if data["temperature"] > 88:
        faulty_component = "Cooling System"
        alerts.append(("High Temperature", "Critical", f"Temperature reached {data['temperature']}°C"))
    if data["vibration"] > 6.0:
        faulty_component = "Bearings & Shaft"
        alerts.append(("Excessive Vibration", "Critical", f"Vibration reached {data['vibration']} mm/s"))
    if data["pressure"] > 9.5:
        if faulty_component == "None":
            faulty_component = "Hydraulic Valve"
        alerts.append(("High Pressure", "Warning", f"Pressure reached {data['pressure']} bar"))
    if data["torque"] > 65 or data["machine_load"] > 88:
        if faulty_component == "None":
            faulty_component = "Gearbox / Drive"
        alerts.append(("Overload Risk", "Warning", f"Torque {data['torque']} Nm / Load {data['machine_load']}%"))

    if status == "Critical" and not alerts:
        faulty_component = "Main Motor"
        alerts.append(("Failure Risk", "Critical", f"AI predicted {failure_pct}% failure probability"))

    return {
        "failure_probability": failure_pct,
        "health_score": health_score,
        "predicted_status": status,
        "faulty_component": faulty_component,
        "alerts": alerts,
    }
