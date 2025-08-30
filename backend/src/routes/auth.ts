import { Router } from 'express';
import User from '../models/User';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { OAuth2Client } from 'google-auth-library';

dotenv.config();
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const client = new OAuth2Client(CLIENT_ID);

function signToken(payload:{id:string,email:string,name?:string}) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

// Request OTP (signup/login)
router.post('/request-otp', async (req, res) => {
  const { email } = req.body;
  if(!email) return res.status(400).json({ message: 'Email required' });
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  let user = await User.findOne({ email });
  if(!user){
    user = new User({ email, otp, otpExpires: new Date(Date.now()+10*60*1000)});
  } else {
    user.otp = otp;
    user.otpExpires = new Date(Date.now()+10*60*1000);
  }
  await user.save();
  console.log('OTP for', email, otp); // in production send email
  return res.json({ message: 'OTP sent (check server console in demo)' });
});

// Verify OTP and create account if needed
router.post('/verify-otp', async (req, res) => {
  const { email, otp, name, password } = req.body;
  if(!email || !otp) return res.status(400).json({ message: 'Email and OTP required' });
  const user = await User.findOne({ email });
  if(!user) return res.status(400).json({ message: 'No user found' });
  if(!user.otp || user.otp !== otp || !user.otpExpires || user.otpExpires < new Date()) {
    return res.status(400).json({ message: 'Invalid or expired OTP' });
  }
  // clear OTP
  user.otp = undefined;
  user.otpExpires = null;
  if(name) user.name = name;
  if(password){
    const hashed = await bcrypt.hash(password, 10);
    user.password = hashed;
  }
  await user.save();
  const token = signToken({ id: user._id.toString(), email: user.email, name: user.name });
  return res.json({ token, user: { email: user.email, name: user.name } });
});

// Login with email + password
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({ message: 'Email and password required' });
  const user = await User.findOne({ email });
  if(!user || !user.password) return res.status(400).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
  const token = signToken({ id: user._id.toString(), email: user.email, name: user.name });
  return res.json({ token, user: { email: user.email, name: user.name } });
});

// Google login (send id_token from client)
router.post('/google', async (req, res) => {
  const { id_token } = req.body;
  if(!id_token) return res.status(400).json({ message: 'id_token required' });
  try{
    const ticket = await client.verifyIdToken({ idToken: id_token, audience: CLIENT_ID });
    const payload = ticket.getPayload();
    if(!payload || !payload.email) return res.status(400).json({ message: 'Invalid token payload' });
    let user = await User.findOne({ email: payload.email });
    if(!user){
      user = new User({ email: payload.email, name: payload.name, googleId: payload.sub });
      await user.save();
    } else if(!user.googleId){
      user.googleId = payload.sub;
      await user.save();
    }
    const token = signToken({ id: user._id.toString(), email: user.email, name: user.name });
    return res.json({ token, user: { email: user.email, name: user.name } });
  }catch(err){
    console.error(err);
    return res.status(400).json({ message: 'Google verification failed' });
  }
});

export default router;
