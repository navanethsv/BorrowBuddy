const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const authRoutes = require('./routes/auth');
const itemRoutes = require('./routes/items');
const requestRoutes = require('./routes/requests');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Basic health check route
app.get('/', function (req, res) {
  res.json({ message: 'BorrowBuddy API is running' });
});

let connectionPromise = null;

// Connects to MongoDB once and reuses the active connection across serverless invocations
async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGO_URI) {
    throw new Error('Missing MONGO_URI environment variable');
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGO_URI)
      .catch(function (error) {
        connectionPromise = null;
        throw error;
      });
  }

  await connectionPromise;
  return mongoose.connection;
}

// Ensure MongoDB is connected before handling API requests (needed on Vercel/serverless)
app.use('/api', async function (req, res, next) {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    res.status(500).json({ message: 'Database connection failed.' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/requests', requestRoutes);

// Connects to MongoDB and starts the Express server
async function startServer() {
  if (!process.env.MONGO_URI) {
    console.error('Missing MONGO_URI in backend/.env');
    process.exit(1);
  }

  try {
    await connectToDatabase();
    console.log('Connected to MongoDB');

    const port = process.env.PORT || 5000;
    app.listen(port, function () {
      console.log('Server running on port ' + port);
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
}

// Export app for testing and start server when run directly
if (require.main === module) {
  startServer();
}

module.exports = app;
