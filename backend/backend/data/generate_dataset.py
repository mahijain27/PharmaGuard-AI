"""Reproducible synthetic examples, with overlapping class distributions."""

import numpy as np
import pandas as pd


def generate_supply_chain_data(n_samples=2000, seed=42):
    rng = np.random.default_rng(seed)
    y = rng.permutation(np.arange(n_samples) < round(0.15 * n_samples)).astype(int)
    # Shared handling conditions induce correlation without determining the label.
    stress = rng.normal(y, 0.9)

    def valid():
        return rng.binomial(1, np.clip(0.95 - 0.12 * stress, 0.25, 0.99))

    df = pd.DataFrame(
        dict(
            batch_id=[f"B{i:05}" for i in range(n_samples)],
            supplier_id=np.where(
                rng.random(n_samples) < 0.16 + 0.28 * y,
                rng.integers(21, 101, n_samples),
                rng.integers(1, 21, n_samples),
            ),
            temperature_log=rng.normal(5 + stress, 1.7).clip(-20, 50),
            humidity_log=rng.normal(45 + 5 * stress, 10).clip(0, 100),
            shipment_duration_days=rng.poisson(6 + 2 * y) + 1,
            barcode_checksum_valid=valid(),
            packaging_seal_intact=valid(),
            expiry_date_format_valid=valid(),
            label_language_count=rng.integers(1, 6, n_samples),
            distributor_verified=valid(),
            price_deviation_pct=rng.normal(-15 * y, 14).clip(-100, 100),
            reorder_frequency=rng.poisson(20 - 4 * y) + 1,
            lot_number_format_valid=valid(),
            regulatory_approval_code=rng.integers(1, 10000, n_samples),
            label=y,
        )
    )
    df.to_csv("supply_chain_data.csv", index=False)
    return df


def generate_anomaly_data(n_samples=1500, seed=43):
    rng = np.random.default_rng(seed)
    n = n_samples + round(n_samples / 15)
    y = rng.permutation(np.arange(n) >= n_samples).astype(int)
    # Each unusual shipment has a volume, delay or returns disturbance.
    volume, delay, returns = np.eye(3)[rng.integers(3, size=n)].T * y
    quantity = rng.lognormal(np.log(500), 0.4) * np.where(
        volume, rng.choice([0.3, 3], n), 1
    )
    df = pd.DataFrame(
        dict(
            transaction_id=[f"T{i:06}" for i in range(n)],
            order_quantity=quantity,
            delivery_time_hours=rng.lognormal(np.log(24) + delay, 0.4),
            invoice_amount_usd=quantity
            * rng.lognormal(np.log(20) - volume * 0.5, 0.25),
            return_rate_pct=rng.gamma(2, 1 + returns * 4).clip(0, 100),
            complaint_count=rng.poisson(1 + returns * 5),
            route_deviation_km=rng.gamma(2, 3 + delay * 7),
            customs_clearance_days=rng.gamma(4, 0.5 + delay * 0.6),
            storage_temp_avg=rng.normal(5 + delay * 2, 1.5).clip(-30, 60),
            is_anomaly=y,
        )
    )
    df.to_csv("anomaly_data.csv", index=False)
    return df


if __name__ == "__main__":
    generate_supply_chain_data()
    generate_anomaly_data()
