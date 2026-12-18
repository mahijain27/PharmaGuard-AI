"""Read and publish a forest together with its fitted preprocessing."""

from pathlib import Path
from tempfile import NamedTemporaryFile

import joblib

BATCH_PIPELINE = "batch_pipeline.pkl"
TRANSACTION_PIPELINE = "transaction_pipeline.pkl"
FORMAT_VERSION = 1


def save_pipeline(path, *, model, imputer, scaler):
    """Publish a complete pipeline with a single replacement on the same filesystem."""
    path = Path(path)
    with NamedTemporaryFile(
        dir=path.parent, prefix=f".{path.name}.", suffix=".tmp", delete=False
    ) as temporary:
        temporary_path = Path(temporary.name)
    try:
        joblib.dump(
            {
                "version": FORMAT_VERSION,
                "model": model,
                "imputer": imputer,
                "scaler": scaler,
            },
            temporary_path,
        )
        temporary_path.replace(path)
    finally:
        temporary_path.unlink(missing_ok=True)


def load_pipeline(path, columns):
    artifact = joblib.load(path)
    if not isinstance(artifact, dict) or artifact.get("version") != FORMAT_VERSION:
        raise ValueError("Unsupported model artifact version")
    model, imputer, scaler = (artifact[key] for key in ("model", "imputer", "scaler"))
    if list(imputer.feature_names_in_) != columns or any(
        part.n_features_in_ != len(columns) for part in (model, scaler)
    ):
        raise ValueError("Model and preprocessing feature schema mismatch")
    return model, imputer, scaler
