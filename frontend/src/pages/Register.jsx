import { useState } from 'react'
import { Link } from 'react-router-dom'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleRegister = () => {
    if (!name || !email || !password) {
      alert('Sab kuch likho pehle')
      return
    }
    alert('Account ban gaya, ' + name)
  }

  return (
    <div style={{display:'flex', justifyContent:'center', padding:'60px 20px'}}>
      <div style={{background:'white', padding:'40px', borderRadius:'15px', width:'350px', boxShadow:'0 5px 25px rgba(0,0,0,0.1)'}}>
        <h1 style={{textAlign:'center', marginBottom:'25px'}}>Register</h1>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} style={{width:'100%', marginBottom:'15px'}} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{width:'100%', marginBottom:'15px'}} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{width:'100%', marginBottom:'20px'}} />
        <button onClick={handleRegister} style={{width:'100%', padding:'13px', fontSize:'16px'}}>Register</button>
        <p style={{textAlign:'center', marginTop:'18px', color:'#666'}}>
          Account hai pehle se? <Link to="/login">Login karo</Link>
        </p>
      </div>
    </div>
  )
}

export default Register