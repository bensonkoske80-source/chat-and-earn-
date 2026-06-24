import { Router } from 'express';
import Withdrawal from '../models/Withdrawal.js';
import Setting from '../models/Setting.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/balance', auth, async (req, res) => {
  try {
    const pendingWithdrawals = await Withdrawal.aggregate([
      { $match: { userId: req.user._id, status: { $in: ['pending', 'approved'] } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    res.json({
      availableBalance: req.user.availableBalance || 0,
      totalEarnings: req.user.totalEarnings || 0,
      pendingWithdrawals: pendingWithdrawals[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-withdrawals', auth, async (req, res) => {
  try {
    const withdrawals = await Withdrawal.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(withdrawals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/request', auth, async (req, res) => {
  try {
    const { amount, withdrawalMethod, withdrawalDetails } = req.body;

    if (req.user.availableBalance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    const setting = await Setting.findOne({ key: 'min-withdrawal' });
    const minAmount = setting?.value?.amount || 1;
    if (amount < minAmount) {
      return res.status(400).json({ message: `Minimum withdrawal is $${minAmount}` });
    }

    const exchangeSetting = await Setting.findOne({ key: 'exchange-rate' });
    const exchangeRate = exchangeSetting?.value?.rate || 130;
    const amountKES = Math.round(amount * exchangeRate);

    const withdrawal = await Withdrawal.create({
      userId: req.user._id,
      amount,
      amountKES,
      withdrawalMethod,
      withdrawalDetails,
      metadata: { amountKES, exchangeRate },
    });

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { availableBalance: -amount },
    });

    // IntaSend payout would be initiated here
    // const intasend = new IntaSend(process.env.INTASEND_PUBLISHABLE_KEY, process.env.INTASEND_SECRET_KEY, true);
    // await intasend.payout().send({ ... });

    res.status(201).json(withdrawal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
