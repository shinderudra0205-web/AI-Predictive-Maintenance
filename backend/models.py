from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="operator")  # "admin" or "operator"
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Machine(Base):
    __tablename__ = "machines"
    id = Column(Integer, primary_key=True, index=True)
    machine_code = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    machine_type = Column(String, nullable=False)
    location = Column(String, default="Plant Floor A")
    status = Column(String, default="Healthy")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class SensorReading(Base):
    __tablename__ = "sensor_readings"
    id = Column(Integer, primary_key=True, index=True)
    machine_id = Column(Integer, ForeignKey("machines.id"), nullable=False)
    temperature = Column(Float, nullable=False)
    vibration = Column(Float, nullable=False)
    rpm = Column(Float, nullable=False)
    pressure = Column(Float, nullable=False)
    operating_hours = Column(Float, nullable=False)
    torque = Column(Float, nullable=False)
    machine_load = Column(Float, nullable=False)
    recorded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True, index=True)
    machine_id = Column(Integer, ForeignKey("machines.id"), nullable=False)
    failure_probability = Column(Float, nullable=False)
    health_score = Column(Float, nullable=False)
    predicted_status = Column(String, nullable=False)   # Healthy / Warning / Critical
    faulty_component = Column(String, default="None")   # Used by Three.js 3D highlight
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    machine_id = Column(Integer, ForeignKey("machines.id"), nullable=False)
    alert_type = Column(String, nullable=False)
    severity = Column(String, nullable=False)           # Warning / Critical
    message = Column(String, nullable=False)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class MaintenanceLog(Base):
    __tablename__ = "maintenance_logs"
    id = Column(Integer, primary_key=True, index=True)
    machine_id = Column(Integer, ForeignKey("machines.id"), nullable=False)
    scheduled_date = Column(String, nullable=False)
    action_recommended = Column(String, nullable=False)
    status = Column(String, default="Scheduled")
    notes = Column(String, default="")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
