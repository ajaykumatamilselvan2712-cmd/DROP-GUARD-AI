# DROP GUARD AI 💧

A software-only smart water monitoring and possible-leak detection demo. No physical hardware is required. The app generates simulated water-flow readings, analyses unusual usage, and displays live alerts and analytics.

## Features
- Animated React dashboard with responsive layout and high-contrast teal/navy styling
- Simulated readings for multiple buildings / zones
- Express API with demo data generator and rule-based anomaly detection
- Optional MongoDB persistence (the app works without MongoDB)
- Python + scikit-learn Isolation Forest training/demo script
- Consumption trend chart, alert feed, zone status, and water-savings estimate

## Requirements
- Node.js 18+ and npm
- Optional: Python 3.9+ with pip for the ML script
- Optional: MongoDB for persistent readings

## Run the app
Open a terminal in this folder:

```bash
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173). The API runs at http://localhost:5000.

### MongoDB (optional)
By default, the server uses in-memory demo data. To enable MongoDB, create `server/.env` based on `server/.env.example`, set `MONGODB_URI`, and restart the server. MongoDB is not needed for the demonstration.

### Python ML demo (optional)
```bash
cd ml
python -m pip install -r requirements.txt
python train_detector.py
```
This trains an Isolation Forest on generated sample readings and prints anomaly predictions. The web demo uses the Express detector so it can run without Python.

## Demo behaviour
- Normal readings are generated automatically.
- A few readings are deliberately varied to demonstrate abnormal patterns.
- An alert means *possible leak / unusual usage*, not a confirmed leak. Verify the pipeline physically before taking action.
- All readings are simulated; they are not real sensor measurements.

## Project structure
```
client/   React + Vite + Recharts frontend
server/   Express API + simulation + optional MongoDB
ml/       Python scikit-learn Isolation Forest demo
```

## Windows quick start
1. Extract the ZIP file.
2. Install Node.js LTS if it is not already installed.
3. Double-click `START-WINDOWS.bat` (first launch installs dependencies).
4. Open the local Vite address printed in the terminal.

If Windows blocks the batch file, open PowerShell in the extracted folder and run:
```powershell
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```
