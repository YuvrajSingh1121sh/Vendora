import { useParams, Link } from 'react-router-dom'
import { products } from '../data/products'

function ProductDetails({ addToCart }) {
  const { id } = useParams()
  const product = products.find((p) => p.id === Number(id))

  if (!product) return <h2 style={{padding:'30px'}}>Product nahi mila</h2>

  return (
    <div style={{display:'flex', gap:'40px', padding:'40px', flexWrap:'wrap', background:'white'}}>
      <img src={product.image} alt={product.name} style={{width:'400px', maxWidth:'100%', height:'400px', objectFit:'cover', borderRadius:'15px'}} />
      <div style={{maxWidth:'450px'}}>
        <Link to="/products" style={{color:'#888', textDecoration:'none'}}>← Back</Link>
        <h1 style={{margin:'15px 0'}}>{product.name}</h1>
        <span style={{background:'#f0fdf4', color:'#16a34a', padding:'4px 10px', borderRadius:'12px'}}>{product.rating} ★</span>
        <p style={{margin:'20px 0'}}>
          <b style={{fontSize:'32px'}}>₹{product.price}</b>{' '}
          <span style={{textDecoration:'line-through', color:'#aaa', fontSize:'20px'}}>₹{product.old}</span>{' '}
          <span style={{color:'#16a34a', fontWeight:'bold'}}>50% off</span>
        </p>
        <p style={{color:'#666', lineHeight:'1.6', marginBottom:'25px'}}>{product.description}</p>
        <p style={{color:'#666', marginBottom:'25px'}}>Free Delivery</p>
        <button onClick={() => addToCart(product)} style={{background:'#222', color:'white', padding:'14px 40px', borderRadius:'30px', fontSize:'16px'}}>Add to Cart</button>
      </div>
    </div>
  )
}

export default ProductDetails