import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, trim: true, maxlength: 200 },
}, { timestamps: true });

// Case-insensitive uniqueness: "API" and "api" clash, original casing is kept
serviceSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export default mongoose.model('Service', serviceSchema);
