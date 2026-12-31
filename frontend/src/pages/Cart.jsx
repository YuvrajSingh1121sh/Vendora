import { Link } from 'react-router-dom'

function Cart({ cart, removeFromCart }) {
  const total = cart.reduce((sum, item) => sum + item.price, 0)

  const checkout = () => {
    alert('Order placed! Total ₹' + total)
  }

  if (cart.length === 0) {
    return (
      <div style={{textAlign:'center', padding:'80px 20px'}}>
        <h1>🛒 Cart khali hai</h1>
        <p style={{color:'#666', margin:'15px 0'}}>Kuch pasand karo pehle</p>
        <Link to="/products">
          <button style={{padding:'13px 35px', fontSize:'16px'}}>Shopping Karo</button>
        </Link>
      </div>
    )
  }

  return (
    <div style={{padding:'30px', maxWidth:'800px', margin:'0 auto'}}>
      <h1 style={{marginBottom:'20px'}}>Your Cart</h1>
      {cart.map((item, index) => (
        <div key={index} style={{display:'flex', gap:'20px', alignItems:'center', background:'white', borderRadius:'12px', padding:'15px', marginBottom:'12px'}}>
          <img src={item.image} alt={item.name} style={{width:'80px', height:'80px', objectFit:'cover', borderRadius:'8px'}} />
          <div style={{flex:1}}>
            <h3>{item.name}</h3>
            <p style={{marginTop:'5px'}}>₹{item.price}</p>
          </div>
          <button onClick={() => removeFromCart(index)} style={{background:'#dc2626'}}>Remove</button>
        </div>
      ))}
      <div style={{background:'white', borderRadius:'12px', padding:'20px', marginTop:'20px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Total: ₹{total}</h2>
        <button onClick={checkout} style={{background:'green', padding:'14px 35px', fontSize:'17px'}}>
          Checkout
        </button>
      </div>
    </div>
  )
}

export default Cart