import { Router } from 'express';
import auth from '../middleware/auth';
import Note from '../models/Note';
import User from '../models/User';

const router = Router();

router.get('/', auth, async (req:any, res) => {
  const userId = req.user.id;
  const notes = await Note.find({ user: userId }).sort({ createdAt: -1 });
  res.json({ notes });
});

router.post('/', auth, async (req:any, res) => {
  const userId = req.user.id;
  const { title, content } = req.body;
  const note = await Note.create({ user: userId, title, content });
  res.json({ note });
});

router.delete('/:id', auth, async (req:any, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  const note = await Note.findById(id);
  if(!note) return res.status(404).json({ message: 'Note not found' });
  if(note.user.toString() !== userId) return res.status(403).json({ message: 'Not allowed' });
  await note.remove();
  res.json({ message: 'Deleted' });
});

export default router;
