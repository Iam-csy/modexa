require('dotenv').config();

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const modelRoutes = require('./routes/modelRoutes');
const providerRoutes = require('./routes/providerRoutes');
const simulatorRoutes = require('./routes/simulatorRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

// Render, Railway etc. put a proxy in front of the app.
// Without this the rate limiter would see every user as the same IP.
app.set('trust proxy', 1);

// CLIENT_URL can hold one or many frontend URLs separated by commas.
// If it is empty (local development) every origin is allowed.
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // No origin means Postman, curl or a server-to-server call
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const error = new Error(`Origin ${origin} is not allowed by CORS`);
      error.statusCode = 403;
      return callback(error);
    },
  })
);

app.use(express.json({ limit: '10kb' }));

app.use(
  '/api',
  rateLimit({
    windowMs: RATE_LIMIT_WINDOW_MS,
    max: Number(process.env.RATE_LIMIT_MAX) || 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again in a few minutes' },
  })
);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Modexa API is running' });
});

app.use('/api/models', modelRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/simulator', simulatorRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(notFound);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
