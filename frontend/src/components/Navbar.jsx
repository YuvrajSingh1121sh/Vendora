import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar({ cartCount, wishlistCount = 0 }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav style={{display:'flex', gap:'25px', padding:'16px 30px', background:'white', borderBottom:'1px solid #e5e5e5', alignItems:'center'}}>
      <Link to="/" style={{color:'#222', textDecoration:'none', fontWeight:'bold', fontSize:'22px'}}>Vendora</Link>
      <Link to="/products" style={{color:'#555', textDecoration:'none'}}>Products</Link>
      <Link to="/cart" style={{color:'#555', textDecoration:'none'}}>Cart ({cartCount})</Link>
      <Link to="/wishlist" style={{color:'#555', textDecoration:'none'}}>Wishlist ({wishlistCount})</Link>
      {user ? (
        <>
          <span style={{color:'#555'}}>{user.email}</span>
          <button onClick={handleLogout} style={{background:'#222', color:'white', padding:'8px 16px', borderRadius:'20px'}}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" style={{color:'#555', textDecoration:'none'}}>Login</Link>
          <Link to="/register" style={{color:'#555', textDecoration:'none'}}>Register</Link>
        </>
      )}
    </nav>
  )
}

export default Navbar