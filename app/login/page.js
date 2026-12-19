"use client"
import { useState } from 'react'
import { supabase } from '../../supabase'

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [msg, setMsg] = useState("")
  const [isSignup, setIsSignup] = useState(false)

  const handle = async () => {
    if (isSignup) {
      const { error } = await supabase.auth.signUp({ email, password })
      setMsg(error ? error.message : "Check your email to confirm, then login!")
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMsg(error.message)
      else window.location.href = "/"
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: 30, border: '1px solid #eee', borderRadius: 12, fontFamily: 'sans-serif' }}>
      <h1>FaShion<span style={{ color: '#e91e63' }}>.</span></h1>
      <h2>{isSignup ? "Create Account" : "Welcome Back"}</h2>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={{ width: '100%', padding: 12, marginBottom: 10, borderRadius: 8, border: '1px solid #ddd' }} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" style={{ width: '100%', padding: 12, marginBottom: 10, borderRadius: 8, border: '1px solid #ddd' }} />
      <button onClick={handle} style={{ width: '100%', padding: 12, background: '#000', color: '#fff', border: 'none', borderRadius: 8 }}>{isSignup ? "Sign Up" : "Login"}</button>
      <p style={{ color: 'red' }}>{msg}</p>
      <p onClick={() => setIsSignup(!isSignup)} style={{ cursor: 'pointer', color: '#e91e63', textAlign: 'center' }}>{isSignup ? "Already have account? Login" : "No account? Sign Up"}</p>
      <p style={{ textAlign: 'center' }}><a href="/">← Back to Shop</a></p>
    </div>
  )
}