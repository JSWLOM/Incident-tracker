import mongoose from 'mongoose';

export const STATUSES = ['investigating', 'identified', 'monitoring', 'resolved'];
export const SEVERITIES = ['minor', 'major', 'critical'];

const updateSchema = new mongoose.Schema({
  status: { type: String, enum: STATUSES, required: true },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, optimisticConcurrency: true });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  severity: { type: String, enum: SEVERITIES, required: true },
  status: { type: String, enum: STATUSES, default: 'investigating' },
  services: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
    validate: [
      (list) => list.length > 0 && new Set(list.map(String)).size === list.length,
      'Select at least one service, without duplicates',
    ],
  },
  updates: [updateSchema],
  resolvedAt: Date,
}, { timestamps: true });

incidentSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Incident', incidentSchema);
