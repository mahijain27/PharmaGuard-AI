def risk_level(counterfeit_probability):
    """Demo policy for both authentication endpoints."""
    if counterfeit_probability >= 0.85:
        return "HIGH"
    if counterfeit_probability >= 0.4:
        return "MEDIUM"
    return "LOW"
