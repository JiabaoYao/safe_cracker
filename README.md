# Safe Cracker

Full-stack app for the `crack_safe` function: enter a 10-digit combination, crack the safe, and see attempts and time in real time (streaming) or as a single result.

## Prerequisites

- **Python 3.11+**
- **Node.js 18+** and npm

## Environment setup

### 1. Clone the repo

```bash
git clone https://github.com/JiabaoYao/safe_cracker.git
cd safe_cracker
```

### 2. Backend (Python)

Create and activate a virtual environment, then install dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 3. Frontend (Node)

```bash
cd client
npm install
cd ..
```

## Run the app

Use two terminals.

**Terminal 1 — Backend (Flask API on port 5000)**

```bash
source .venv/bin/activate
cd server
python main.py
```


**Terminal 2 — Frontend (Vite dev server)**

```bash
cd client
npm run dev
```

Open the URL shown (usually http://localhost:5173). The frontend proxies `/api` to the backend, so you can submit a 10-digit combination and see live attempt count and time taken.

## Deactivate Python environment

When you’re done with the backend:

```bash
deactivate
```
