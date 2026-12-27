#AGEIS – AI-Driven Fraud Detection Platform

<p align="center">
  <img src="assets/aegis-banner.svg" alt="IntentLock banner" width="100%" />
</p>

<p align="center">
  <strong>AI-driven fraud detection and risk intelligence platform</strong>
</p>

<p align="center">
  <a href="https://github.com/sabarish3187/IntentLock-/actions/workflows/ci.yml">
    <!--<img src="https://github.com/sabarish3187/IntentLock-/actions/workflows/ci.yml/badge.svg" alt="CI" />
  </a> --!>
    
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="MIT License" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-005571?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Nginx-009639?style=flat-square&logo=nginx&logoColor=white" alt="Nginx" />
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
  <br/>
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/SQLAlchemy-CA1F26?style=flat-square&logo=sqlalchemy&logoColor=white" alt="SQLAlchemy" />
  <img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white" alt="PyTorch" />
  <img src="https://img.shields.io/badge/scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white" alt="Scikit-learn" />
  <img src="https://img.shields.io/badge/Node-20-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js" />
</p>

Ageis is an AI-powered fraud detection and risk intelligence platform that combines transaction analysis, machine learning-based risk scoring, and graph-based anomaly detection.

It is designed to identify suspicious activities, highlight high-risk transactions, explain potential threats, and help analysts investigate fraud more effectively.

## Contents

- Overview
- Key Features
- Visual Overview
- Architecture
- Repository Structure
- Getting Started
- Configuration
- API Endpoints
- Testing
- Docker and Deployment
- Roadmap
- Contributing
- Security and License

## Overview

Ageis is a full-stack fraud detection platform with a FastAPI backend and a modern React-based analyst dashboard.

It combines machine learning, graph intelligence, risk profiling, and alert management to provide an explainable view of suspicious transactions and account activities.

## Key Features

- **AI-Powered Fraud Detection:** Analyze transactions using machine learning.
- **Risk Scoring:** Identify and classify potentially suspicious activities.
- **Graph Intelligence:** Detect suspicious relationships and network anomalies.
- **Fraud Alerts:** Highlight high-risk transactions for investigation.
- **Analyst Dashboard:** Monitor fraud metrics and system activity.
- **Investigation Workflows:** Support fraud analysis and case management.

## Visual Overview

<p align="center">
  <img src="assets/metrics.svg" alt="IntentLock metrics preview" width="100%" />
</p>

## Signal Flow

<p align="center">
  <img src="assets/flow.svg" alt="IntentLock signal flow" width="100%" />
</p>

## Deployment Topology

<p align="center">
  <img src="assets/deployment.svg" alt="IntentLock deployment topology" width="100%" />
</p>

## Architecture

```mermaid
flowchart LR
    Analyst[Analyst Dashboard] -->|HTTPS| Nginx
    Nginx --> Frontend[React / Vite Frontend]
    Frontend -->|API Requests| API[FastAPI Backend]
    API --> DB[(PostgreSQL)]
    API --> ML[Machine Learning Models]
    ML --> Fraud[Fraud Detection]
    ML --> Risk[Risk Scoring]
    ML --> Graph[Graph Anomaly Detection]
    API --> Logs[(Application Logs)]
```

User → CloudFront → S3 (React dashboard)
  │
  └→ API Gateway → ECS Fargate (FastAPI + ML models)
                        ├→ RDS PostgreSQL (data)
                        └→ CloudWatch (logs)

## Repository Structure

```text
Ageis/
│
├── api/
│   ├── app/
│   ├── tests/
│   ├── requirements-dev.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── assets/
│   ├── aegis-banner.svg
│   ├── metrics.svg
│   ├── flow.svg
│   └── deployment.svg
│
├── .github/
│   └── workflows/
│
├── docker-compose.yml
├── README.md
└── LICENSE
```

*The structure above is a representative overview. Some files and folders may differ depending on your current implementation.*

## Getting Started

### Requirements

- Python 3.11
- Node.js 20 or later
- npm
- Git
- Docker (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/sabarish3187/IntentLock-.git
cd IntentLock-
```

### 2. Backend Setup

Open a terminal:

```bash
cd api
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
python -m pip install -r requirements-dev.txt
```

Create your environment file:

```bash
copy .env.example .env
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

## Configuration

Backend configuration is managed through:

```text
api/.env
```

Refer to:

```text
api/.env.example
```

Depending on your implementation, configuration variables may include:

- `DATABASE_URL`
- `SECRET_KEY`
- `API_KEY`
- `MODEL_PATH`
- `FRAUD_DETECTION_THRESHOLD`

Frontend configuration may use:

- `VITE_API_URL`
- `VITE_API_KEY`

Never commit real passwords, API keys, or secret environment variables to GitHub.

## API Endpoints

The following are example endpoints documented for the platform:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check API health |
| GET | `/api/v1/dashboard/metrics` | Retrieve dashboard metrics |
| GET | `/api/v1/fraud/alerts` | Retrieve fraud alerts |
| POST | `/api/v1/fraud/analyze` | Analyze a transaction |
| GET | `/api/v1/accounts/monitored` | Retrieve monitored accounts |
| GET | `/api/v1/compliance/frameworks` | Retrieve compliance frameworks |

Check the running API documentation at `/docs` for the actual available endpoints.

## Testing and Quality

### Backend

From the `api/` directory:

```bash
pytest
```

### Frontend

From the `frontend/` directory:

```bash
npm run lint
npm test
npm run build
```

Run only the commands supported by the scripts configured in your project.

## Docker and Deployment

If Docker Compose is configured:

```bash
docker compose up --build
```

Typical development URLs:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`

Actual ports depend on your Docker Compose configuration.

## Roadmap

Potential future improvements:

- Advanced machine learning models and model evaluation.
- Real-time transaction monitoring.
- Improved fraud ring detection.
- Explainable AI-based risk analysis.
- Advanced investigation and case management.
- Redis-backed caching.
- Streaming transaction ingestion.
- Enhanced authentication and API security.

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Test your implementation.
5. Submit a pull request.

## Security

If you discover a security vulnerability, please report it responsibly rather than publishing sensitive details in a public issue.

## License

This project is licensed under the MIT License, subject to the availability of the `LICENSE` file in this repository.

---

<p align="center">
  <strong>IntentLock – Detect Fraud. Understand Risk. Protect Trust.</strong>
</p>
