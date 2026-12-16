FROM python:3.12-slim
WORKDIR /work
COPY requirements.txt graph.txt ./
RUN pip install --no-cache-dir -r graph.txt
COPY *.py *.json ./
CMD ["python","-m","uvicorn","app:app","--port","18321","--host","0.0.0.0"]
