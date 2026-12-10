import { Router } from 'express';
import Service from '../models/Service.js';
import Incident from '../models/Incident.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  res.json(await Service.find().sort({ name: 1 }));
});

router.post('/', requireRole('admin'), async (req, res) => {
  const { name, description } = req.body ?? {};
  res.status(201).json(await Service.create({ name, description }));
});

router.delete('/:id', requireRole('admin'), async (req, res) => {
  if (await Incident.exists({ services: req.params.id })) {
    return res.status(409).json({ message: 'Service has incidents and cannot be deleted' });
  }
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) return res.status(404).json({ message: 'Service not found' });
  res.status(204).end();
});

export default router;
