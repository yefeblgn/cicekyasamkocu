# Çiçek Yaşam Koçu

Yaşam koçluğu e-ticaret/içerik platformu. FastAPI tabanlı backend ve React (Vite) tabanlı frontend.

## Yapı

```
backend/    FastAPI uygulaması (Python)
frontend/   React + Vite arayüzü
```

## Backend kurulumu

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # Linux/macOS
pip install -r requirements.txt
cp .env.example .env          # değerleri doldur
uvicorn app.main:app --reload
```

API varsayılan olarak `http://localhost:8000` üzerinde çalışır.

## Frontend kurulumu

```bash
cd frontend
npm install
cp .env.example .env          # VITE_API_URL ayarla
npm run dev
```

Production build:

```bash
npm run build
```

## Ortam değişkenleri

Tüm gizli bilgiler (veritabanı, JWT, API anahtarları, SMTP) `.env` dosyalarından okunur. Bu dosyalar versiyon kontrolüne dahil edilmez; örnek değerler için `backend/.env.example` ve `frontend/.env.example` dosyalarına bakın.
