import { Router } from 'express';
import ChatSession from '../models/ChatSession.js';
import Setting from '../models/Setting.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/my-sessions', auth, async (req, res) => {
  try {
    const sessions = await ChatSession.find({ teacherId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/sessions', auth, async (req, res) => {
  try {
    const setting = await Setting.findOne({ key: 'chat-earnings' });
    const earningsPerSession = setting?.value?.amount || 2;

    const session = await ChatSession.create({
      teacherId: req.user._id,
      earnings: earningsPerSession,
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/messages', auth, async (req, res) => {
  try {
    const session = await ChatSession.findOne({
      _id: req.params.id,
      teacherId: req.user._id,
    });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    res.json(session.messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
