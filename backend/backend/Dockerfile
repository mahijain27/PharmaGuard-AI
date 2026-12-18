FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 MPLCONFIGDIR=/tmp/matplotlib
WORKDIR /app
COPY requirements.txt .
RUN --mount=type=secret,id=ca_bundle,target=/run/secrets/ca.pem \
    if [ -f /run/secrets/ca.pem ]; then export PIP_CERT=/run/secrets/ca.pem; fi && \
    pip install --no-cache-dir --only-binary=:all: -r requirements.txt
COPY --chmod=755 . .
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 CMD ["python","-c","import json,urllib.request,sys; sys.exit(json.load(urllib.request.urlopen('http://localhost:8000/api/health', timeout=3))['status'] != 'ok')"]
CMD ["uvicorn", "api.app:app", "--host", "0.0.0.0", "--port", "8000"]
