import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from api.schemas.models import BatchRequest, TransactionRequest
from data.generate_dataset import generate_supply_chain_data, generate_anomaly_data
from api.utils.loader import ModelStore


def test_fitted_artifacts(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    ModelStore.load_all()
    for generate, schema, label, imputer, scaler in [
        (
            generate_supply_chain_data,
            BatchRequest,
            "label",
            ModelStore.prep.imputer_class,
            ModelStore.prep.scaler,
        ),
        (
            generate_anomaly_data,
            TransactionRequest,
            "is_anomaly",
            ModelStore.prep.imputer_anom,
            ModelStore.prep.minmax_scaler,
        ),
    ]:
        df = generate()
        pd.testing.assert_frame_equal(df, generate())
        for row in df.to_dict("records"):
            schema.model_validate(row)
        assert not df[list(schema.model_fields)].duplicated().any()
        train, test = train_test_split(
            df, test_size=0.2, stratify=df[label], random_state=42
        )
        fit, val = train_test_split(
            train, test_size=0.2, stratify=train[label], random_state=42
        )
        assert set(fit.index).isdisjoint(test.index.union(val.index))
        assert scaler.n_samples_seen_ == len(fit)
        assert label not in imputer.feature_names_in_
        np.testing.assert_allclose(
            imputer.statistics_[: len(schema.model_fields)],
            fit[list(schema.model_fields)].median(),
        )
