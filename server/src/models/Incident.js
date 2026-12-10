import mongoose from 'mongoose';

export const STATUSES = ['investigating', 'identified', 'monitoring', 'resolved'];
export const SEVERITIES = ['minor', 'major', 'critical'];

const updateSchema = new mongoose.Schema({
  status: { type: String, enum: STATUSES, required: true },
  message: { type: String, required: true, trim: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  severity: { type: String, enum: SEVERITIES, required: true },
  status: { type: String, enum: STATUSES, default: 'investigating' },
  services: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
    validate: [(list) => list.length > 0, 'Select at least one service'],
  },
  updates: [updateSchema],
  resolvedAt: Date,
}, { timestamps: true });

export default mongoose.model('Incident', incidentSchema);
