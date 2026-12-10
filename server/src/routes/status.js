import { Router } from 'express';
import Incident from '../models/Incident.js';
import Service from '../models/Service.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const HEALTH_BY_SEVERITY = {
  minor: 'degraded',
  major: 'partial outage',
  critical: 'major outage',
};

const SEVERITY_WEIGHT = {
  minor: 1,
  major: 2,
  critical: 3,
};

router.get('/', async (req, res) => {
  const [services, unresolved] = await Promise.all([
    Service.find().sort({ name: 1 }).lean(),
    Incident.find({ status: { $ne: 'resolved' } })
      .select('title severity status services updates')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const incidentUpdates = (incident) =>
    incident.updates.map((update) => ({
      message: update.message,
      createdAt: update.createdAt,
    }));

  const serviceStatus = services.map((service) => {
    const affected = unresolved.filter((incident) =>
      incident.services.some((serviceId) => String(serviceId) === String(service._id)),
    );

    const worst = affected.reduce(
      (current, incident) =>
        !current || SEVERITY_WEIGHT[incident.severity] > SEVERITY_WEIGHT[current]
          ? incident.severity
          : current,
      null,
    );

    return {
      name: service.name,
      health: worst ? HEALTH_BY_SEVERITY[worst] : 'operational',
    };
  });

  const incidents = unresolved.map((incident) => ({
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    updates: incidentUpdates(incident),
  }));

  res.json({ services: serviceStatus, incidents });
});

router.get('/stats', requireAuth, async (req, res) => {
  const [stats] = await Incident.aggregate([
    {
      $facet: {
        openCount: [
          { $match: { status: { $ne: 'resolved' } } },
          { $count: 'count' },
        ],
        openBySeverity: [
          { $match: { status: { $ne: 'resolved' } } },
          { $group: { _id: '$severity', count: { $sum: 1 } } },
        ],
        resolutionAverage: [
          {
            $match: {
              status: 'resolved',
              resolvedAt: { $type: 'date' },
            },
          },
          {
            $project: {
              minutes: {
                $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 60000],
              },
            },
          },
          { $group: { _id: null, average: { $avg: '$minutes' } } },
        ],
      },
    },
  ]);

  const openBySeverity = { minor: 0, major: 0, critical: 0 };
  for (const severity of stats.openBySeverity) {
    openBySeverity[severity._id] = severity.count;
  }

  res.json({
    openCount: stats.openCount[0]?.count ?? 0,
    openBySeverity,
    averageResolutionMinutes: stats.resolutionAverage[0]?.average ?? null,
  });
});

export default router;
