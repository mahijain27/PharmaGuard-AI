"""
Preprocessing & Feature Engineering
All paths are absolute — no os.chdir dependency.
Separate imputers for classification and anomaly pipelines.
"""

import pandas as pd
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer
import joblib
import os

# Absolute paths — always resolve relative to this file's location, never CWD
_THIS_DIR = os.path.dirname(os.path.abspath(__file__))
_BACKEND_DIR = os.path.dirname(_THIS_DIR)
_MODELS_DIR = os.path.join(_BACKEND_DIR, "trained_models")

SCALER_CLASS_PATH = os.path.join(_MODELS_DIR, "scaler_classification.pkl")
IMPUTER_CLASS_PATH = os.path.join(_MODELS_DIR, "imputer_classification.pkl")
SCALER_ANOM_PATH = os.path.join(_MODELS_DIR, "scaler_anomaly.pkl")
IMPUTER_ANOM_PATH = os.path.join(_MODELS_DIR, "imputer_anomaly.pkl")

# Column order must match exactly what was used during training
BATCH_FEATURE_ORDER = [
    "supplier_id",
    "temperature_log",
    "humidity_log",
    "shipment_duration_days",
    "barcode_checksum_valid",
    "packaging_seal_intact",
    "expiry_date_format_valid",
    "label_language_count",
    "distributor_verified",
    "price_deviation_pct",
    "reorder_frequency",
    "lot_number_format_valid",
    "regulatory_approval_code",
    "trust_score",
    "cold_chain_ok",
    "price_suspicious",
    "supplier_risk",
    "seal_barcode_combo",
]

TRANSACTION_FEATURE_ORDER = [
    "order_quantity",
    "delivery_time_hours",
    "invoice_amount_usd",
    "return_rate_pct",
    "complaint_count",
    "route_deviation_km",
    "customs_clearance_days",
    "storage_temp_avg",
    "delivery_efficiency",
    "cost_per_unit",
    "risk_score",
]


class PharmaPreprocessor:
    def __init__(self):
        # Separate imputer per pipeline — they must NEVER share an instance
        self.scaler = StandardScaler()
        self.minmax_scaler = MinMaxScaler()
        self.imputer_class = SimpleImputer(strategy="median")
        self.imputer_anom = SimpleImputer(strategy="median")
        self.feature_columns = None

    # ─────────────────────────────────────────────
    #  Supply Chain Pipeline (Classification)
    # ─────────────────────────────────────────────
    @staticmethod
    def batch_features(df):
        df = df.copy()

        df["trust_score"] = (
            df["barcode_checksum_valid"] * 0.25
            + df["packaging_seal_intact"] * 0.20
            + df["expiry_date_format_valid"] * 0.15
            + df["distributor_verified"] * 0.25
            + df["lot_number_format_valid"] * 0.15
        )
        df["cold_chain_ok"] = (
            (df["temperature_log"].between(2, 8)) & (df["humidity_log"].between(30, 60))
        ).astype(int)
        df["price_suspicious"] = (df["price_deviation_pct"] < -25).astype(int)
        df["supplier_risk"] = (df["supplier_id"] > 20).astype(int)
        df["seal_barcode_combo"] = (
            df["packaging_seal_intact"] * df["barcode_checksum_valid"]
        )

        return df[BATCH_FEATURE_ORDER]

    def preprocess_supply_chain(self, df):
        y = df["label"]
        df = self.batch_features(df)
        self.feature_columns = BATCH_FEATURE_ORDER
        train, test, y_train, y_test = train_test_split(
            df[BATCH_FEATURE_ORDER], y, test_size=0.2, random_state=42, stratify=y
        )
        return train, test, y_train, y_test, self.feature_columns

    def save_classification(self):
        joblib.dump(self.scaler, SCALER_CLASS_PATH)
        joblib.dump(self.imputer_class, IMPUTER_CLASS_PATH)

    # ─────────────────────────────────────────────
    #  Anomaly Detection Pipeline
    # ─────────────────────────────────────────────
    @staticmethod
    def transaction_features(df):
        X = df.copy()
        X["delivery_efficiency"] = X["order_quantity"] / (X["delivery_time_hours"] + 1)
        X["cost_per_unit"] = X["invoice_amount_usd"] / X["order_quantity"].clip(lower=1)
        X["risk_score"] = (
            X["return_rate_pct"] * 0.3
            + X["complaint_count"] * 0.4
            + X["route_deviation_km"] * 0.3
        )

        return X[TRANSACTION_FEATURE_ORDER]

    def preprocess_anomaly(self, df):
        labels = df["is_anomaly"].values
        X = self.transaction_features(df)
        train, test, labels_train, y_test = train_test_split(
            X[TRANSACTION_FEATURE_ORDER],
            labels,
            test_size=0.2,
            random_state=42,
            stratify=labels,
        )
        train, val, _, self.val_labels = train_test_split(
            train, labels_train, test_size=0.2, stratify=labels_train, random_state=42
        )
        X_train = self.minmax_scaler.fit_transform(
            self.imputer_anom.fit_transform(train)
        )
        self.validation = self.minmax_scaler.transform(self.imputer_anom.transform(val))
        X_test = self.minmax_scaler.transform(self.imputer_anom.transform(test))
        os.makedirs(_MODELS_DIR, exist_ok=True)
        joblib.dump(self.minmax_scaler, SCALER_ANOM_PATH)
        joblib.dump(self.imputer_anom, IMPUTER_ANOM_PATH)
        print(f"    [✓] Saved scaler + imputer (anomaly) -> trained_models/")

        return X_train, X_test, y_test, TRANSACTION_FEATURE_ORDER

    # ─────────────────────────────────────────────
    #  Single-Record Inference (API use)
    # ─────────────────────────────────────────────
    def transform_batches(self, records):
        frame = self.batch_features(pd.DataFrame(records))
        return self.scaler.transform(self.imputer_class.transform(frame)), frame

    def transform_single_batch(self, raw):
        scaled, frame = self.transform_batches([raw])
        return scaled, frame.iloc[0, 13:].round(4).to_dict()

    def transform_single_transaction(self, raw):
        frame = self.transaction_features(pd.DataFrame([raw]))
        scaled = self.minmax_scaler.transform(self.imputer_anom.transform(frame))
        return scaled, frame.iloc[0, 8:].round(4).to_dict()
