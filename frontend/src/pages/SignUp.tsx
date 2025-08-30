import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function SignUp(){
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const requestOtp = async () => {
    setError('');
    try{
      await axios.post(import.meta.env.VITE_API_BASE + '/api/auth/request-otp', { email });
      alert('OTP sent (check backend console).');
    }catch(err:any){
      setError(err?.response?.data?.message || 'OTP request failed');
    }
  };

  const verifyOtp = async () => {
    setError('');
    try{
      const res = await axios.post(import.meta.env.VITE_API_BASE + '/api/auth/verify-otp', { email, otp, name, password });
      localStorage.setItem('token', res.data.token);
      nav('/dashboard');
    }catch(err:any){
      setError(err?.response?.data?.message || 'Verify failed');
    }
  };

  return (
    <div className='container'>
      <h2>Sign Up</h2>
      {error && <div className='error'>{error}</div>}
      <input placeholder='Name' value={name} onChange={e=>setName(e.target.value)} />
      <input placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} />
      <button onClick={requestOtp}>Request OTP</button>
      <input placeholder='OTP' value={otp} onChange={e=>setOtp(e.target.value)} />
      <input placeholder='Password' type='password' value={password} onChange={e=>setPassword(e.target.value)} />
      <button onClick={verifyOtp}>Verify & Create</button>
    </div>
  )
}
