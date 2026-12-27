FROM python:3.11-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends build-essential ffmpeg \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
 && apt-get purge -y build-essential && apt-get autoremove -y

COPY app ./app

ENV MODEL_DIR=/models PYTHONUNBUFFERED=1
VOLUME ["/models"]
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
