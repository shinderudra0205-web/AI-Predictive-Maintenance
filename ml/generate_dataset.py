import numpy as np
import pandas as pd

np.random.seed(42)
n = 5000

temperature = np.clip(np.random.normal(68, 16, n), 30, 125)
vibration = np.clip(np.random.normal(3.5, 2.0, n), 0.2, 12.0)
rpm = np.clip(np.random.normal(1500, 320, n), 600, 2800)
pressure = np.clip(np.random.normal(6.5, 1.9, n), 1.5, 13.0)
operating_hours = np.random.uniform(50, 5000, n)
torque = np.clip(np.random.normal(44, 15, n), 10, 95)
machine_load = np.clip(np.random.normal(68, 18, n), 15, 100)

# Realistic failure risk based on abnormal operating conditions
risk = (
    (temperature > 88).astype(float) * 1.4
    + (vibration > 6.0).astype(float) * 1.5
    + (pressure > 9.5).astype(float) * 1.0
    + (torque > 65).astype(float) * 1.0
    + (machine_load > 88).astype(float) * 0.8
    + (operating_hours > 3800).astype(float) * 0.7
    + np.random.normal(0, 0.35, n)
)

failure = (risk >= 1.5).astype(int)

df = pd.DataFrame({
    "temperature": np.round(temperature, 2),
    "vibration": np.round(vibration, 2),
    "rpm": np.round(rpm, 1),
    "pressure": np.round(pressure, 2),
    "operating_hours": np.round(operating_hours, 1),
    "torque": np.round(torque, 2),
    "machine_load": np.round(machine_load, 1),
    "failure": failure,
})

df.to_csv("machine_sensor_data.csv", index=False)
print(f"Saved {len(df)} rows to machine_sensor_data.csv")
print("Failure breakdown:\n", df["failure"].value_counts())
