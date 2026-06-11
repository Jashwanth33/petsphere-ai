const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { initSocket } = require('./services/socketService');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Too many requests, please try again later.' });
app.use('/api/', limiter);

app.use('/api/v1', routes);

app.get('/', (req, res) => {
  res.json({
    name: 'PetSphere API',
    version: '1.0.0',
    description: 'AI Powered Pet Ecosystem Platform',
    endpoints: {
      auth: '/api/v1/auth',
      pets: '/api/v1/pets',
      marketplace: '/api/v1/marketplace',
      products: '/api/v1/products',
      breeding: '/api/v1/breeding',
      health: '/api/v1/health',
      vet: '/api/v1/vet',
      community: '/api/v1/community',
      ai: '/api/v1/ai',
      messages: '/api/v1/messages',
      notifications: '/api/v1/notifications',
      insurance: '/api/v1/insurance',
    }
  });
});

app.use(errorHandler);

// Initialize Socket.io
const io = initSocket(server);

server.listen(PORT, () => {
  console.log(`PetSphere API running on port ${PORT}`);
  console.log(`WebSocket server initialized`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

module.exports = app;
