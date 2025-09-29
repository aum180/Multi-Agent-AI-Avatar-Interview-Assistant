# backend/Dockerfile
FROM python:3.12.9

WORKDIR /app

# Copy and install dependency files
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY ./app /app/app

# Copy environment file (optional: can also be mounted at runtime)
COPY .env /app/.env

# Set environment variables
ENV PYTHONPATH=/app

# Expose backend port
EXPOSE 8000

# Run application with uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
