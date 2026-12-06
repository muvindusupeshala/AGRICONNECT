require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const connectDB = require('./config/db');
const redisService = require('./config/redis');
const errorHandler = require('./middlewares/errorHandler');
const configureSocket = require('./sockets/auctionSocket');
const initAuctionCloserCron = require('./jobs/auctionCloserJob');

// Initialize Express & HTTP Server
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT'],
  },
});

// Connect Database & Redis
connectDB();
redisService.connect();

// Middlewares
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/listings', require('./routes/listingRoutes'));
app.use('/api/market-prices', require('./routes/marketPriceRoutes'));
app.use('/api/deliveries', require('./routes/deliveryRoutes'));
app.use('/api/weather', require('./routes/weatherRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Health check route
app.get('/', (req, res) => {
  res.json({ success: true, message: 'AgriConnect Sri Lanka API is running live (2026 Edition)' });
});

// Error Handler Middleware
app.use(errorHandler);

// Configure WebSockets & Cron Jobs
configureSocket(io);
initAuctionCloserCron(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 AgriConnect Server running on port ${PORT}`);
});