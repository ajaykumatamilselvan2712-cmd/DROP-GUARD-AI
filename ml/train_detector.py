"""Optional ML demonstration: train an Isolation Forest on simulated flow readings."""
import numpy as np
from sklearn.ensemble import IsolationForest

rng = np.random.default_rng(42)
# Normal readings represent typical hourly flow in litres/hour.
normal = rng.normal(loc=100, scale=13, size=(240, 1)).clip(35, None)
# Add a few deliberately unusual readings for the demo.
anomalies = np.array([[205], [238], [260], [12], [225], [280]], dtype=float)
data = np.vstack([normal, anomalies])

model = IsolationForest(contamination=0.025, random_state=42)
model.fit(normal)
predictions = model.predict(data[-len(anomalies):])
scores = model.decision_function(data[-len(anomalies):])

print("DROP GUARD AI — Isolation Forest demo")
print("------------------------------------")
for flow, prediction, score in zip(anomalies.flatten(), predictions, scores):
    status = "POSSIBLE ANOMALY — inspect this zone" if prediction == -1 else "Within expected range"
    print(f"Flow: {flow:>6.1f} L/hr | {status} | model score: {score:.3f}")
print("\nNote: this is a sample model using synthetic data, not proof of a real leak.")
