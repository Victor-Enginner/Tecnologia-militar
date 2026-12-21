FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /srv/midgard
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ backend/
COPY domain/ domain/
COPY sources/ sources/
COPY *.html *.js *.css ./
USER 10001:10001
EXPOSE 8789
CMD ["python","-m","uvicorn","backend.main:app","--host","0.0.0.0","--port","8789"]
