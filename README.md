# AI Course Coach - Full-Stack Application

A personalized learning platform with AI-powered course recommendations and code analysis capabilities.

## Overview

This application provides students with:

- **Personalized course recommendations** based on learning patterns and performance
- **Progress tracking** across enrolled courses
- **Code analysis** for JavaScript programming exercises
- **Deterministic AI recommendations** without external LLM dependencies

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Django REST Framework + Python
- **Database**: SQLite (easily configurable for PostgreSQL)
- **Testing**: Vitest (frontend) + pytest-django (backend)

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- Git

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed demo data
python manage.py seed_demo

# Run tests
pytest

# Start development server
python manage.py runserver
```

The backend API will be available at `http://127.0.0.1:8000/api/`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run tests
npm test

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173/`

## API Endpoints

### Student Management

- `GET /api/students/{id}/overview/` - Get student progress across courses
- `GET /api/students/{id}/recommendation/` - Get AI-powered next lesson recommendation

### Learning Activities

- `POST /api/attempts/` - Record student attempt data
- `POST /api/analyze-code/` - Analyze JavaScript code for issues

## Running Tests

### Backend Tests

```bash
cd backend
pytest
```

### Frontend Tests

```bash
cd frontend
npm test
```

## Project Structure

```
/
├── backend/                 # Django REST API
│   ├── api/
│   │   ├── models.py       # Database models
│   │   ├── views.py        # API endpoints
│   │   ├── serializers.py  # Data serialization
│   │   ├── services/       # Business logic
│   │   └── tests.py        # API tests
│   └── requirements.txt
├── frontend/                # React application
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Page components
│   │   ├── api/            # API client
│   │   └── ai/             # Client-side AI logic
│   └── package.json
├── README.md               # This file
└── DESIGN.md               # AI design documentation
```

## Features

### AI Course Coach

- **Deterministic recommendations** based on student performance patterns
- **Multi-factor scoring** considering time, progress, difficulty, and mastery
- **Explainable AI** with clear reasoning for each recommendation
- **Confidence scoring** from 0-1 indicating recommendation strength

### Code Analysis

- **Static analysis** for JavaScript code
- **Common issue detection**: unused variables, off-by-one errors, missing returns
- **Actionable feedback** with suggested fixes
- **No external LLM dependency** - pure algorithmic analysis

### Student Dashboard

- **Course progress tracking** with visual progress bars
- **Learning activity history** and next recommended activities
- **Interactive code editor** for programming exercises

## Development

### Backend Development

```bash
cd backend
source .venv/bin/activate
python manage.py runserver
```

### Frontend Development

```bash
cd frontend
npm run dev
```

### Database

The application uses SQLite by default. To use PostgreSQL in production:

1. Install `psycopg2-binary`
2. Update `DATABASES` setting in `backend/settings.py`

## Deployment

### Backend (AWS EC2)

```bash
# Install system dependencies
sudo apt update
sudo apt install python3-pip nginx postgresql

# Clone and setup
git clone <your-repo>
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic
gunicorn backend.wsgi:application --bind 0.0.0.0:8000
```

### Frontend (AWS S3 + CloudFront)

```bash
cd frontend
npm run build
# Upload dist/ to S3 bucket
# Configure CloudFront distribution
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run all tests
6. Submit a pull request

## License

This project is part of a coding assignment and is not licensed for commercial use.
