import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import tensorflow as tf

# 1. Load dataset
df = pd.read_csv("machine_sensor_data.csv")
features = [
    "temperature", "vibration", "rpm",
    "pressure", "operating_hours", "torque", "machine_load"
]
X = df[features].values
y = df["failure"].values

# 2. Split & scale features
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)

scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# 3. Build TensorFlow neural network
model = tf.keras.Sequential([
    tf.keras.layers.Input(shape=(7,)),
    tf.keras.layers.Dense(32, activation="relu"),
    tf.keras.layers.Dropout(0.2),
    tf.keras.layers.Dense(16, activation="relu"),
    tf.keras.layers.Dense(1, activation="sigmoid"),
])

model.compile(
    optimizer="adam",
    loss="binary_crossentropy",
    metrics=["accuracy"],
)

# 4. Train
model.fit(X_train, y_train, epochs=20, batch_size=32, validation_split=0.15, verbose=1)

# 5. Evaluate & save model + scaler
loss, accuracy = model.evaluate(X_test, y_test, verbose=0)
print(f"\nTest Accuracy: {accuracy * 100:.2f}%")

model.save("failure_model.keras")
joblib.dump(scaler, "scaler.pkl")
print("Saved failure_model.keras and scaler.pkl!")

# 6. Quick test prediction (Healthy vs Critical)
samples = np.array([
    [62.0, 2.1, 1450.0, 6.0, 800.0, 38.0, 60.0],   # Normal machine
    [98.5, 8.2, 2200.0, 10.8, 4300.0, 76.0, 94.0], # Overheating + high vibration
])
preds = model.predict(scaler.transform(samples), verbose=0).flatten()
for name, prob in zip(["Healthy Sample", "High-Risk Sample"], preds):
    print(f"{name} -> Failure Probability: {prob * 100:.1f}% | Health Score: {(1 - prob) * 100:.1f}%")
