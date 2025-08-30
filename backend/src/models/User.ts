import { Schema, model } from 'mongoose';

interface IUser {
  name?: string;
  email: string;
  password?: string;
  googleId?: string;
  otp?: string | null;
  otpExpires?: Date | null;
}

const userSchema = new Schema<IUser>({
  name: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  googleId: { type: String },
  otp: { type: String },
  otpExpires: { type: Date }
}, { timestamps: true });

export default model<IUser>('User', userSchema);
