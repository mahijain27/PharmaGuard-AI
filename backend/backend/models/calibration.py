"""Optional sigmoid calibration bound to one Keras artifact."""

from pathlib import Path
from hashlib import sha256
import json
from scipy.special import expit


def digest(path):
    return sha256(Path(path).read_bytes()).hexdigest()


def load_calibration(path):
    sidecar = Path(path).with_suffix(".json")
    if sidecar.exists():
        params = json.loads(sidecar.read_text())
        if params["sha256"] != digest(path):
            raise ValueError("Calibration does not match CNN weights")
        return params
    return None


def calibrated_score(counterfeit, params):
    if params is None:
        return counterfeit
    return expit(params["slope"] * counterfeit + params["intercept"])
