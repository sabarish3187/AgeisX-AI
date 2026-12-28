"""Train the fraud model on SYNTHETIC data (for demo only). Run from api/: python train_model.py"""

import numpy as np
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split

from app.ml_models.fraud_detector import FraudDetector

rng = np.random.default_rng(42)
N = 5000


def make(n, fraud):
    """Make n transactions. Columns follow FraudDetector.feature_names."""
    day = rng.integers(0, 7, n)
    return np.column_stack([
        rng.lognormal(9.8 if fraud else 7.0, 1.0, n),                      # amount
        rng.integers(0, 8, n) if fraud else rng.integers(6, 24, n),        # hour
        day,                                                               # day_of_week
        (day >= 5).astype(int),                                            # is_weekend
        rng.poisson(5 if fraud else 1, n),                                 # transaction_velocity
        rng.lognormal(7.0, 0.5, n),                                        # avg_transaction_amount
        rng.integers(1, 400 if fraud else 2000, n),                        # account_age_days
        rng.exponential(300 if fraud else 20, n),                          # distance_from_home
        rng.binomial(1, 0.7 if fraud else 0.08, n),                        # new_device
        rng.binomial(1, 0.5 if fraud else 0.05, n),                        # vpn_usage
        rng.poisson(2 if fraud else 0.2, n),                               # failed_login_attempts
    ])


n_fraud = N // 10
X = np.vstack([make(N - n_fraud, False), make(n_fraud, True)])
y = np.array([0] * (N - n_fraud) + [1] * n_fraud)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)

detector = FraudDetector()
detector.train(X_train, y_train)
print(classification_report(y_test, detector.model.predict(detector.scaler.transform(X_test))))
detector.save_model()
print("Saved to", detector.model_path)
