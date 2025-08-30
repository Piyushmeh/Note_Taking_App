import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface Note { _id: string; title: string; content: string }

export default function Dashboard(){
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  const token = localStorage.getItem('token');
  useEffect(()=> {
    if(!token) { nav('/'); return; }
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try{
      const res = await axios.get(import.meta.env.VITE_API_BASE + '/api/notes', { headers: { Authorization: 'Bearer ' + token } });
      setNotes(res.data.notes);
    }catch(err:any){
      setError(err?.response?.data?.message || 'Failed to load notes');
    }
  };

  const addNote = async () => {
    try{
      const res = await axios.post(import.meta.env.VITE_API_BASE + '/api/notes', { title, content }, { headers: { Authorization: 'Bearer ' + token } });
      setNotes(prev => [res.data.note, ...prev]);
      setTitle(''); setContent('');
    }catch(err:any){
      setError(err?.response?.data?.message || 'Failed to add');
    }
  };

  const del = async (id:string) => {
    try{
      await axios.delete(import.meta.env.VITE_API_BASE + '/api/notes/' + id, { headers: { Authorization: 'Bearer ' + token } });
      setNotes(prev => prev.filter(n => n._id !== id));
    }catch(err:any){
      setError('Delete failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    nav('/');
  };

  return (
    <div className='container'>
      <h2>Dashboard</h2>
      <button onClick={logout}>Logout</button>
      {error && <div className='error'>{error}</div>}
      <div className='note-form'>
        <input placeholder='Title' value={title} onChange={e=>setTitle(e.target.value)} />
        <textarea placeholder='Content' value={content} onChange={e=>setContent(e.target.value)} />
        <button onClick={addNote}>Add Note</button>
      </div>
      <div className='notes'>
        {notes.map(n=> (
          <div key={n._id} className='note'>
            <h4>{n.title}</h4>
            <p>{n.content}</p>
            <button onClick={()=>del(n._id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}
