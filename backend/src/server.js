import express from 'express';
import cors from 'cors';
import { initializeSchema } from './database/connection.js';
import analyticsRoutes from './routes/analytics.js';
import csasRoutes from './routes/csas.js';
import certificationsRoutes from './routes/certifications.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database
await initializeSchema();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/analytics', analyticsRoutes);
app.use('/api/csas', csasRoutes);
app.use('/api/certifications', certificationsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Certification Tracker API running on http://localhost:${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/api/analytics/dashboard`);
});
