import joblib
import pytest

from models.artifacts import FORMAT_VERSION, save_pipeline


def test_failed_publish_leaves_previous_pipeline_intact(tmp_path, monkeypatch):
    path = tmp_path / "pipeline.pkl"
    params = {
        "model": "current model",
        "imputer": "current imputer",
        "scaler": "current scaler",
    }
    save_pipeline(path, **params)
    expected = path.read_bytes()

    def interrupted_dump(_artifact, target):
        target.write_bytes(b"incomplete")
        raise OSError("write interrupted")

    with monkeypatch.context() as patch:
        patch.setattr(joblib, "dump", interrupted_dump)
        with pytest.raises(OSError, match="write interrupted"):
            save_pipeline(path, **dict(params, model="new model"))

    assert path.read_bytes() == expected
    assert joblib.load(path) == {"version": FORMAT_VERSION, **params}
    assert list(tmp_path.iterdir()) == [path]
