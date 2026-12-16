from fastapi.testclient import TestClient
from api.app import app, ModelStore
from api.schemas.models import BatchRequest, TransactionRequest
from unittest.mock import patch, Mock
import io, csv
from PIL import Image


def example(schema):
    return {
        name: field.json_schema_extra["example"]
        for name, field in schema.model_fields.items()
    }


def test_api():
    with TestClient(app) as client, patch("joblib.load", side_effect=AssertionError):
        assert client.get("/api/health").json()["status"] == "ok"
        batch = example(BatchRequest)
        route = "/api/predict/batch"
        single = client.post(route, json=batch)
        assert single.status_code == 200, single.text
        assert client.post(route, json={}).status_code == 422
        assert (
            client.post(
                "/api/predict/transaction", json=example(TransactionRequest)
            ).status_code
            == 200
        )
        data = io.StringIO()
        writer = csv.DictWriter(data, fieldnames=list(batch))
        writer.writeheader()
        writer.writerows([batch, dict(batch, supplier_id=0), batch])
        bulk = client.post(
            route + "/bulk", files={"file": ("b.csv", data.getvalue())}
        ).json()
        assert bulk["processed"] == 2 and bulk["errors"] == 1, bulk
        assert bulk["results"][2]["confidence"] == single.json()["confidence"]
        assert (
            client.post(route + "/bulk", files={"file": ("b.csv", b"\xff")}).status_code
            == 400
        )
        with (
            patch.object(ModelStore, "tf_available", True),
            patch.object(ModelStore, "cnn_model", Mock()),
            patch.object(ModelStore, "cnn_calibration", None),
        ):

            def upload(data):
                return client.post(
                    "/api/predict/image", files={"file": ("a.png", data, "image/png")}
                )

            assert upload(b"invalid").status_code == 400
            buf = io.BytesIO()
            Image.new("RGB", (64, 64)).save(buf, format="PNG")
            for score, pred in [(0.95, 0), (0.05, 1)]:
                ModelStore.cnn_model.predict.return_value = [[score]]
                res = upload(buf.getvalue()).json()
                assert res["prediction"] == pred and res["confidence"] == 0.95, res


def test_health_requires_both_forests():
    with TestClient(app) as client, patch.object(ModelStore, "iso_model", None):
        assert client.get("/api/health").json()["status"] == "degraded"
        assert (
            client.post(
                "/api/predict/transaction", json=example(TransactionRequest)
            ).status_code
            == 503
        )


def test_score_semantics():
    from models.risk import risk_level
    from models.isolation_forest import DistributionAnomalyDetector

    assert list(map(risk_level, [0.01, 0.4, 0.85])) == ["LOW", "MEDIUM", "HIGH"]
    detector = DistributionAnomalyDetector()
    detector.model = Mock()
    detector.model.decision_function.side_effect = [[0.2], [0], [-0.1]]
    results = [detector.predict_single(None) for _ in range(3)]
    assert [r["prediction"] for r in results] == [0, 0, 1]
    assert (
        results[0]["anomaly_score"]
        < results[1]["anomaly_score"]
        < results[2]["anomaly_score"]
    )


def test_wrong_preprocessor_degrades_health(monkeypatch):
    from api.utils import loader

    monkeypatch.setattr(loader, "IMPUTER_CLASS_PATH", loader.SCALER_ANOM_PATH)
    with TestClient(app) as client:
        info = client.get("/api/health").json()
        assert info["status"] == "degraded"
        assert info["models_loaded"]["isolation_forest"]
        assert not info["models_loaded"]["random_forest"]
        assert (
            client.post("/api/predict/batch", json=example(BatchRequest)).status_code
            == 503
        )


def test_cnn_artifact_binding(tmp_path):
    import pytest
    from models.calibration import load_calibration, calibrated_score
    from api.utils.loader import CNN_MODEL_PATH
    from pathlib import Path
    from shutil import copyfile

    weights = Path(CNN_MODEL_PATH)
    params = load_calibration(weights)
    assert params is not None
    assert 0 < calibrated_score(0.25, params) < calibrated_score(0.35, params) < 1
    other = tmp_path / "cnn.keras"
    other.write_bytes(b"different")
    copyfile(weights.with_suffix(".json"), other.with_suffix(".json"))
    with pytest.raises(ValueError):
        load_calibration(other)


def test_cnn_endpoint_with_tensorflow(tmp_path):
    import pytest

    pytest.importorskip("tensorflow")
    from models.cnn_model import generate_packaging_images

    generate_packaging_images(1, save_dir=tmp_path, seed=45)
    with TestClient(app) as client:
        assert client.get("/api/health").json()["models_loaded"]["cnn"]
        for file in tmp_path.glob("*/*.png"):
            response = client.post(
                "/api/predict/image",
                files={"file": (file.name, file.read_bytes(), "image/png")},
            )
            assert response.status_code == 200
            result = response.json()
            assert result["label"] == file.parent.name.upper()
            assert 0.5 <= result["confidence"] <= 1
