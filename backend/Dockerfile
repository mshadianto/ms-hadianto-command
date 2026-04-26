FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY moni_bridge.py moni_agent_sdk.py ./

EXPOSE 8080

CMD ["uvicorn", "moni_bridge:app", "--host", "0.0.0.0", "--port", "8080"]
