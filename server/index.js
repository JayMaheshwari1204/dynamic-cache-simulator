const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const cacheClient = require('./cacheClient');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- MongoDB Setup ---
// Replace with actual MongoDB connection string. Using local DB for dev.
const MONGO_URI = 'mongodb://127.0.0.1:27017/smartcache';

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('MongoDB Connection Error:', err));

const DataSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: String
});
const DataModel = mongoose.model('Data', DataSchema);


// --- Configuration State ---
let currentDbLag = 500;
let currentTtl = 60000;

// --- Artificial Delay for DB Simulation ---
const simulateDbDelay = () => new Promise(resolve => setTimeout(resolve, currentDbLag));

// --- Cache-Aside Middleware Example Route ---
app.get('/api/data/:key', async (req, res) => {
  const { key } = req.params;
  const startTime = Date.now();

  try {
    // 1. Check C++ Cache Engine first
    const cacheResult = await cacheClient.get(key);

    if (cacheResult.status === 'hit') {
      const latency = Date.now() - startTime;
      return res.json({
        source: 'Cache',
        data: cacheResult.value,
        latency,
      });
    }

    // 2. Cache Miss -> Query MongoDB
    await simulateDbDelay(); // Simulate slow DB disk I/O
    let dbData = await DataModel.findOne({ key });

    if (!dbData) {
      // Auto-generate missing data for visualization purposes so we never hit a 404
      dbData = await DataModel.create({ 
        key, 
        value: `Data_Payload_${key.split('_')[1] || Math.floor(Math.random() * 1000)}` 
      });
    }

    // 3. Update Cache for future requests
    await cacheClient.set(key, dbData.value, currentTtl);

    const latency = Date.now() - startTime;
    return res.json({
      source: 'Database',
      data: dbData.value,
      latency,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server Error' });
  }
});

// Admin Route to Seed DB
app.post('/api/seed', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(500).json({ error: 'MongoDB is not running locally. Please start your MongoDB server.' });
  }

  const { count } = req.body || { count: 10 };
  try {
    await DataModel.deleteMany({});
    const items = [];
    for (let i = 1; i <= count; i++) {
      items.push({ key: `user_${i}`, value: `Data_Payload_${i}` });
    }
    await DataModel.insertMany(items);
    res.json({ message: `Seeded ${count} items` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to seed database' });
  }
});

// Route to get current cache state for Visualizer
app.get('/api/cache/state', async (req, res) => {
  const stateResult = await cacheClient.state();
  res.json(stateResult);
});

// Update Configuration
app.post('/api/config', async (req, res) => {
  const { capacity, strategy, ttl, dbLag } = req.body;
  
  if (dbLag !== undefined) currentDbLag = dbLag;
  if (ttl !== undefined) currentTtl = ttl * 1000; // convert to ms
  
  if (capacity !== undefined && strategy !== undefined) {
    try {
      await cacheClient.config(capacity, strategy);
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: 'Failed to config cache engine' });
    }
  }
  
  res.json({ message: 'Configuration updated successfully' });
});

// Route to fetch DB keys
app.get('/api/db/keys', async (req, res) => {
    const data = await DataModel.find({}, 'key');
    res.json(data);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
