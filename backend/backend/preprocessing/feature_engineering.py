"""Feature engineering shared by model training and inference."""

import pandas as pd
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer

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
