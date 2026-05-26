const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');
const { setupSocketEvents } = require('./services/socketService');

// Routes
const authRoutes     = require('./routes/authRoutes');
const sosRoutes      = require('./routes/sosRoutes');
const locationRoutes = require('./routes/locationRoutes');
const contactRoutes  = require('./routes/contactRoutes');
const userRoutes     = require('./routes/userRoutes');
const smsRoutes      = require('./routes/smsRoutes');
const reportRoutes   = require('./routes/reportRoutes');

// Load env variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Setup Socket.IO
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Make io accessible in all controllers
app.set('io', io);

// Setup socket events
setupSocketEvents(io);

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚨 SilentSOS Backend API is running!',
    version: '1.0.0',
    endpoints: {
      auth:     '/api/auth',
      sos:      '/api/sos',
      location: '/api/location',
      contacts: '/api/contacts',
      users:    '/api/users',
      sms:      '/api/sms',
      reports:  '/api/reports',
    },
  });
});

// API Routes
app.use('/api/auth',     authRoutes);
app.use('/api/sos',      sosRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/users',    userRoutes);
app.use('/api/sms',      smsRoutes);
app.use('/api/reports',  reportRoutes);

// Global error handler - must be last
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log('================================');
  console.log(`🚀 SilentSOS Server running on port ${PORT}`);
  console.log(`🌍 URL: http://localhost:${PORT}`);
  console.log(`📦 Mode: ${process.env.NODE_ENV}`);
  console.log('================================');
});