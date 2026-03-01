## Environment
1. Activate
```
source .venv/bin/activate
```

2. Deactivate
```
deactivate
```

## Run the app
1. **Backend**: `cd server && python main.py` — serves API at http://127.0.0.1:5000
2. **Frontend**: `cd client && npm run dev` — Vite proxies `/api` to the backend