import mongoose from 'mongoose';

const withdrawalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  amountKES: { type: Number },
  withdrawalMethod: {
    type: String,
    enum: ['mpesa', 'paypal', 'bitcoin'],
    required: true,
  },
  withdrawalDetails: { type: String },
  status: {
    type: String,
    enum: ['pending', 'approved', 'completed', 'rejected'],
    default: 'pending',
  },
  metadata: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

export default mongoose.model('Withdrawal', withdrawalSchema);
