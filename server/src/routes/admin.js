import { Router } from 'express';
import User from '../models/User.js';
import ChatSession from '../models/ChatSession.js';
import Withdrawal from '../models/Withdrawal.js';
import Setting from '../models/Setting.js';
import { auth, admin } from '../middleware/auth.js';

const router = Router();

router.get('/stats', auth, admin, async (req, res) => {
  try {
    const [
      totalUsers, verifiedUsers, totalTasks, activeTasks,
      totalSubmissions, pendingSubmissions, totalPayments,
      verificationRevenue, pendingVerifications,
      recentUsers, recentSubmissions,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ identityVerified: true }),
      ChatSession.countDocuments(),
      ChatSession.countDocuments({ status: 'active' }),
      ChatSession.countDocuments(),
      ChatSession.countDocuments({ status: 'active' }),
      Withdrawal.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Withdrawal.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      User.countDocuments({ identityVerified: false }),
      User.find().sort({ createdAt: -1 }).limit(5),
      ChatSession.find().sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({
      totalUsers,
      verifiedUsers,
      totalTasks,
      activeTasks,
      totalSubmissions,
      pendingSubmissions,
      totalPayments: totalPayments[0]?.total || 0,
      verificationRevenue: verificationRevenue[0]?.total || 0,
      pendingVerifications,
      recentUsers,
      recentSubmissions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/users', auth, admin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/users/:id/verify', auth, admin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { identityVerified: true },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User verified successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/settings/:key', auth, admin, async (req, res) => {
  try {
    const setting = await Setting.findOne({ key: req.params.key });
    res.json(setting || { key: req.params.key, value: null });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/settings/:key', auth, admin, async (req, res) => {
  try {
    const setting = await Setting.findOneAndUpdate(
      { key: req.params.key },
      { value: req.body },
      { upsert: true, new: true }
    );
    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
