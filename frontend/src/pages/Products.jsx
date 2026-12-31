import { Link } from 'react-router-dom'
import { products } from '../data/products'

function Products({ addToCart }) {
  return (
    <div style={{padding:'30px'}}>
      <h1 style={{marginBottom:'20px'}}>Products</h1>
      <div style={{display:'flex', gap:'20px', flexWrap:'wrap'}}>
        {products.map((product) => (
          <div key={product.id} style={{background:'white', width:'260px', borderRadius:'12px', overflow:'hidden', border:'1px solid #eee'}}>
            <Link to={`/product/${product.id}`}>
              <img src={product.image} alt={product.name} style={{width:'100%', height:'220px', objectFit:'cover'}} />
            </Link>
            <div style={{padding:'15px'}}>
              <Link to={`/product/${product.id}`} style={{color:'#222', textDecoration:'none'}}>
                <h3>{product.name}</h3>
              </Link>
              <p style={{margin:'8px 0'}}>
                <b>₹{product.price}</b>{' '}
                <span style={{textDecoration:'line-through', color:'#aaa'}}>₹{product.old}</span>{' '}
                <span style={{color:'#16a34a'}}>{product.rating} ★</span>
              </p>
              <button onClick={() => addToCart(product)} style={{width:'100%', background:'#222', color:'white', padding:'11px', borderRadius:'25px'}}>Add to Cart</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Products