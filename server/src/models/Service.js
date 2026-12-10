import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, trim: true, maxlength: 200 },
}, { timestamps: true });

export default mongoose.model('Service', serviceSchema);
