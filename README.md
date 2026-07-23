# ⚡ ObserveAI — AI-Powered Autonomous Incident Intelligence Platform

> **"Can AI reduce incident investigation time from 2 hours to under 2 minutes?"**  
> **ObserveAI answers YES.**

ObserveAI is an enterprise-grade Autonomous SRE platform modeled after modern observability standard-setters (Datadog, Dynatrace, New Relic, Grafana, Splunk). Instead of acting as a simple LLM wrapper over raw logs, ObserveAI combines **OpenTelemetry ingestion**, **Isolation Forest & Z-Score ML anomaly detection**, **Topological Knowledge Graph building**, and **Gemini 2.5 Pro reasoning** to automate the entire incident lifecycle.

---

## 🌟 The 5 Enterprise Features

1. **🔍 AI Incident Investigator**: Pinpoints exact root cause, confidence score, suspect metrics, and telemetry evidence timeline in under 42 seconds.
2. **🕸️ Intelligent Dependency Intelligence**: Interactive microservice topology map displaying real-time node health, latencies, error rates, and failure propagation down the call tree.
3. **🛠️ AI Operational Runbook**: Auto-generates step-by-step remediation commands, risk levels, recovery time estimates, interactive validation checklists, and rollback plans.
4. **💼 Business Impact Intelligence**: Translates technical metric degradation (e.g., CPU 98% or Pool Lock) into customer session loss (4,200 users), revenue impact ($9,250/hr), and SLA threat index (P1 Critical).
5. **📝 Autonomous Postmortem Generator**: Instantly produces structured, publication-ready markdown postmortems complete with chronological timelines, technical analysis, and action items.

---

## 🏗️ Architecture

```text
┌─────────────────────────────────────────────────────────┐
│                   React Dashboard                       │
│      (Next.js / Vite + React Flow + TailwindCSS)        │
└────────────────────────────┬────────────────────────────┘
                             │ REST API
                   ┌─────────▼─────────┐
                   │  FastAPI Backend  │
                   └─────────┬─────────┘
        ┌────────────────────┼────────────────────┐
 ┌──────▼──────┐      ┌──────▼──────┐      ┌──────▼──────┐
 │ Telemetry   │      │ AI Reasoner │      │ ML Engine   │
 │ Collector   │      │ (Gemini Pro)│      │ (Iso Forest)│
 └──────┬──────┘      └─────────────┘      └─────────────┘
        │
 SigNoz API / OpenTelemetry Simulator
```

---

## 🚀 Quickstart Guide

### 1. Start FastAPI Backend
```bash
cd backend
pip install -r requirements.txt
python run.py
```
*Backend runs on `http://localhost:8000` (API docs at `http://localhost:8000/docs`)*

### 2. Start React Dashboard
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`*

---

## 🔌 API Summary
- `POST /api/v1/investigate` — Trigger AI Incident Investigator analysis
- `GET  /api/v1/graph`       — Fetch live topology knowledge graph & node health
- `POST /api/v1/runbook`     — Synthesize AI operational remediation runbook
- `POST /api/v1/impact`      — Calculate business revenue loss & affected user metrics
- `POST /api/v1/postmortem`  — Generate autonomous Markdown postmortem document
- `POST /api/v1/scenario`    — Switch failure scenario (`db_connection_exhaustion`, `auth_memory_leak`, `normal`)
