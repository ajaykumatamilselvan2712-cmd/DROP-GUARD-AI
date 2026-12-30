import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;

const zones = [
  { id: 'BLK-A', name: 'Academic Block A', building: 'Main Campus', baseline: 95, location: 'North Wing' },
  { id: 'HOSTEL', name: 'Boys Hostel', building: 'Residential', baseline: 120, location: 'East Campus' },
  { id: 'LAB', name: 'Science Laboratories', building: 'Main Campus', baseline: 70, location: 'Central Wing' },
  { id: 'CANTEEN', name: 'Campus Canteen', building: 'Facilities', baseline: 85, location: 'South Wing' },
];
const readingSchema = new mongoose.Schema({ zoneId: String, zoneName: String, flow: Number, usage: Number, status: String, timestamp: { type: Date, default: Date.now } });
let Reading;
let memoryReadings = [];
let mongoReady = false;

function classify(flow, baseline) {
  const ratio = flow / baseline;
  if (ratio > 1.85) return { status: 'critical', score: Math.min(99, Math.round(65 + ratio * 12)), reason: 'Flow is significantly above the expected baseline.' };
  if (ratio > 1.35) return { status: 'warning', score: Math.min(85, Math.round(35 + ratio * 15)), reason: 'Water usage is higher than the expected pattern.' };
  if (flow > 3 && flow < baseline * 0.2) return { status: 'watch', score: 38, reason: 'Low continuous flow detected; review during non-usage hours.' };
  return { status: 'normal', score: Math.max(4, Math.round(ratio * 20)), reason: 'Usage is within the expected range.' };
}
function makeReading(zone, index = 0) {
  const now = new Date();
  const hour = now.getHours();
  const nightFactor = hour >= 0 && hour < 5 ? 0.24 : 1;
  let flow = zone.baseline * nightFactor * (0.78 + Math.random() * 0.42);
  // A deliberate anomaly on the hostel zone makes the demo alert visible.
  if (zone.id === 'HOSTEL' && index % 5 === 0) flow = zone.baseline * 2.05;
  if (zone.id === 'LAB' && index % 7 === 0) flow = zone.baseline * 1.48;
  flow = Math.round(flow * 10) / 10;
  const result = classify(flow, zone.baseline * nightFactor);
  return { zoneId: zone.id, zoneName: zone.name, building: zone.building, location: zone.location, flow, usage: Math.round(flow * 0.72 * 10) / 10, baseline: Math.round(zone.baseline * nightFactor), ...result, timestamp: now.toISOString() };
}
async function saveReadings(rows) {
  if (mongoReady && Reading) {
    try { await Reading.insertMany(rows.map(r => ({ ...r, timestamp: new Date(r.timestamp) }))); } catch (e) { console.error('Mongo save skipped:', e.message); }
  } else {
    memoryReadings = [...rows, ...memoryReadings].slice(0, 300);
  }
}
async function getReadings(limit = 60) {
  if (mongoReady && Reading) return Reading.find().sort({ timestamp: -1 }).limit(limit).lean();
  return memoryReadings.slice(0, limit);
}

app.get('/api/health', (_req, res) => res.json({ ok: true, database: mongoReady ? 'mongodb' : 'demo-memory', message: 'DROP GUARD API is running' }));
app.get('/api/zones', (_req, res) => res.json(zones));
app.get('/api/readings', async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 60, 300);
  res.json(await getReadings(limit));
});
app.post('/api/simulate', async (_req, res) => {
  const rows = zones.map((z, i) => makeReading(z, Date.now() + i));
  await saveReadings(rows);
  res.json({ readings: rows, createdAt: new Date().toISOString() });
});
app.get('/api/dashboard', async (_req, res) => {
  let rows = await getReadings(120);
  if (rows.length < 12) {
    const seed = Array.from({ length: 20 }, (_, i) => makeReading(zones[i % zones.length], i));
    await saveReadings(seed);
    rows = await getReadings(120);
  }
  const latestByZone = zones.map(z => rows.find(r => r.zoneId === z.id) || makeReading(z));
  const alerts = latestByZone.filter(r => r.status !== 'normal').map(r => ({ id: `${r.zoneId}-${r.timestamp}`, ...r }));
  const total = latestByZone.reduce((sum, r) => sum + r.usage, 0);
  const normalEstimate = zones.reduce((sum, z) => sum + z.baseline * 0.72, 0);
  res.json({ zones: latestByZone, alerts, totalUsage: Math.round(total), normalEstimate: Math.round(normalEstimate), potentialWaste: Math.max(0, Math.round(total - normalEstimate)), readings: rows.slice(0, 40).reverse() });
});

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI).then(() => {
    Reading = mongoose.model('Reading', readingSchema); mongoReady = true;
    console.log('MongoDB connected');
  }).catch(err => console.warn('MongoDB unavailable; using demo-memory mode:', err.message));
}
app.listen(PORT, () => console.log(`DROP GUARD API running at http://localhost:${PORT}`));
