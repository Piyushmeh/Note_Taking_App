import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function SignIn(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const handleLogin = async () => {
    setError('');
    try{
      const res = await axios.post(import.meta.env.VITE_API_BASE + '/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      nav('/dashboard');
    }catch(err:any){
      setError(err?.response?.data?.message || 'Login failed');
    }
  };

  const handleRequestOtp = async () => {
    setError('');
    try{
      await axios.post(import.meta.env.VITE_API_BASE + '/api/auth/request-otp', { email });
      alert('OTP sent (check backend console in demo). Then use Verify OTP page on signup to finish.');
    }catch(err:any){
      setError(err?.response?.data?.message || 'OTP request failed');
    }
  };

  return (
    <div className='container'>
      <h2>Sign In</h2>
      {error && <div className='error'>{error}</div>}
      <input placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder='Password' type='password' value={password} onChange={e=>setPassword(e.target.value)} />
      <button onClick={handleLogin}>Sign In</button>
      <hr/>
      <button onClick={handleRequestOtp}>Request OTP</button>
      <p>Don't have account? <a href='/signup'>Sign up</a></p>
    </div>
  )
}
