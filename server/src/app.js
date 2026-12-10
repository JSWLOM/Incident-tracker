import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import serviceRoutes from './routes/services.js';
import incidentRoutes from './routes/incidents.js';
import statusRoutes from './routes/status.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/status', statusRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
