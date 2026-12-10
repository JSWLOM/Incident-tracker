import mongoose from 'mongoose';
import Service from '../models/Service.js';
import { Router } from 'express';
import Incident, { STATUSES } from '../models/Incident.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const ALLOWED_TRANSITIONS = {
  investigating: ['identified', 'monitoring', 'resolved'],
  identified: ['monitoring', 'resolved'],
  monitoring: ['identified', 'resolved'],
  resolved: [],
};

router.post('/', async (req, res) => {
  const { title, severity, services, message } = req.body ?? {};
  if (!Array.isArray(services) || !services.every((id) => mongoose.isValidObjectId(id))) {
    return res.status(400).json({ message: 'Services must be a list of valid IDs' });
  }
  const found = await Service.countDocuments({ _id: { $in: services } });
  if (found !== new Set(services).size) {
    return res.status(400).json({ message: 'One or more services do not exist' });
  }
  const incident = await Incident.create({
    title, severity, services,
    updates: [{ status: 'investigating', message, author: req.user.id }],
  });
  await incident.populate('services');
  res.status(201).json(incident);
});

router.get('/', async (req, res) => {
  const { status } = req.query;
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid incident status' });
  }

  const filter = status ? { status } : {};
  const incidents = await Incident.find(filter)
    .populate('services')
    .populate('updates.author', 'name email')
    .sort({ createdAt: -1 });
  res.json(incidents);
});

router.get('/:id', async (req, res) => {
  const incident = await Incident.findById(req.params.id)
    .populate('services')
    .populate('updates.author', 'name email');
  if (!incident) return res.status(404).json({ message: 'Incident not found' });
  res.json(incident);
});

router.post('/:id/updates', async (req, res) => {
  const { status, message } = req.body ?? {};
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid incident status' });
  }
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ message: 'Update message is required' });
  }

  const incident = await Incident.findById(req.params.id);
  if (!incident) return res.status(404).json({ message: 'Incident not found' });

  if (incident.status === 'resolved') {
    return res.status(409).json({ message: 'Resolved incidents cannot be updated' });
  }

  const sameStatus = incident.status === status;
  if (!sameStatus && !ALLOWED_TRANSITIONS[incident.status].includes(status)) {
    return res.status(409).json({ message: 'Invalid status transition' });
  }

  incident.updates.push({
    status,
    message: message.trim(),
    author: req.user.id,
  });
  incident.status = status;

  if (status === 'resolved') {
    incident.resolvedAt = new Date();
  }

  await incident.save();
  await incident.populate('services');
  await incident.populate('updates.author', 'name email');
  res.status(201).json(incident);
});

export default router;
