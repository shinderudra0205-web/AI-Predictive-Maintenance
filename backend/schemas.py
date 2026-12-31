from pydantic import BaseModel

class MachineCreate(BaseModel):
    machine_code: str
    name: str
    machine_type: str
    location: str = "Plant Floor A"

class SensorInput(BaseModel):
    temperature: float
    vibration: float
    rpm: float
    pressure: float
    operating_hours: float
    torque: float
    machine_load: float
class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    role: str = "operator"  # "admin" or "operator"

class UserLogin(BaseModel):
    email: str
    password: str
class RoleUpdate(BaseModel):
    role: str  # "admin" or "operator"

class AdminUserUpdate(BaseModel):
    name: str
    email: str
    role: str

class PasswordReset(BaseModel):
    new_password: str

class MachineUpdate(BaseModel):
    name: str
    machine_type: str
    location: str
    status: str = "Healthy"
