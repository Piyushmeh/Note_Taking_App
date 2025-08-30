import { Schema, model, Types } from 'mongoose';

const noteSchema = new Schema({
  user: { type: Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: '' },
  content: { type: String, default: '' }
}, { timestamps: true });

export default model('Note', noteSchema);
