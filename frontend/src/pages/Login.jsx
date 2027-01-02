import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    login(email)
    navigate('/')
  }

  return (
    <div style={{maxWidth:'350px', margin:'50px auto', background:'white', padding:'30px', borderRadius:'12px', border:'1px solid #eee'}}>
      <h2 style={{marginBottom:'20px'}}>Login</h2>
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{width:'100%', padding:'12px', marginBottom:'12px', border:'1px solid #ddd', borderRadius:'8px'}} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{width:'100%', padding:'12px', marginBottom:'12px', border:'1px solid #ddd', borderRadius:'8px'}} />
        <button style={{width:'100%', background:'#222', color:'white', padding:'12px', borderRadius:'8px'}}>Login</button>
      </form>
    </div>
  )
}

export default Login