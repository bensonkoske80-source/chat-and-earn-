import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderType: { type: String, enum: ['teacher', 'learner'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const chatSessionSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  learnerId: { type: String, default: () => `learner_${Date.now()}` },
  learnerName: { type: String },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active',
  },
  earnings: { type: Number, default: 0 },
  duration: { type: Number, default: 0 },
  isPaid: { type: Boolean, default: false },
  messages: [messageSchema],
  startedAt: { type: Date, default: Date.now },
  endedAt: Date,
}, { timestamps: true });

export default mongoose.model('ChatSession', chatSessionSchema);
