import { Link } from 'react-router-dom'

function Home() {
  const categories = [
    { name: 'Shoes', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200' },
    { name: 'T-Shirt', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200' },
    { name: 'Watch', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200' },
    { name: 'Bag', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200' },
    { name: 'Sunglasses', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=200' },
  ]

  const products = [
    { name: 'Shoes', price: 999, old: 1999, rating: '4.2', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400' },
    { name: 'T-Shirt', price: 499, old: 999, rating: '4.0', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400' },
    { name: 'Watch', price: 1499, old: 2999, rating: '4.3', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400' },
    { name: 'Bag', price: 1299, old: 2599, rating: '4.1', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400' },
  ]

  return (
    <div style={{paddingBottom:'30px', background:'#fafafa'}}>
      <div style={{display:'flex', gap:'25px', justifyContent:'center', padding:'20px', background:'white', flexWrap:'wrap'}}>
        {categories.map((c) => (
          <div key={c.name} style={{textAlign:'center'}}>
            <img src={c.image} alt={c.name} style={{width:'75px', height:'75px', borderRadius:'50%', objectFit:'cover'}} />
            <p style={{fontSize:'14px', marginTop:'5px', color:'#444'}}>{c.name}</p>
          </div>
        ))}
      </div>

      <div style={{background:'#f1f5f9', color:'#222', textAlign:'center', padding:'45px 20px', margin:'15px', borderRadius:'15px'}}>
        <p style={{letterSpacing:'4px', color:'#64748b', fontSize:'13px'}}>PREMIUM COLLECTION</p>
        <h1 style={{fontSize:'40px', margin:'12px 0'}}>Maha Sale</h1>
        <p style={{fontSize:'17px', marginBottom:'20px', color:'#666'}}>Up to 50% OFF + Free Delivery</p>
        <Link to="/products">
          <button style={{background:'#222', color:'white', padding:'13px 38px', borderRadius:'30px'}}>
            Shop Now
          </button>
        </Link>
      </div>

      <h2 style={{padding:'10px 20px', color:'#222'}}>Products For You</h2>
      <div style={{display:'flex', gap:'15px', padding:'10px 20px', flexWrap:'wrap'}}>
        {products.map((p) => (
          <div key={p.name} style={{background:'white', width:'220px', borderRadius:'12px', overflow:'hidden', border:'1px solid #eee'}}>
            <img src={p.image} alt={p.name} style={{width:'100%', height:'200px', objectFit:'cover'}} />
            <div style={{padding:'12px'}}>
              <p style={{color:'#666'}}>{p.name}</p>
              <p style={{margin:'6px 0'}}>
                <b style={{fontSize:'20px', color:'#222'}}>₹{p.price}</b>{' '}
                <span style={{textDecoration:'line-through', color:'#aaa'}}>₹{p.old}</span>{' '}
                <span style={{color:'#16a34a', fontWeight:'bold'}}>50% off</span>
              </p>
              <p style={{color:'#888', fontSize:'14px', marginBottom:'6px'}}>Free Delivery</p>
              <span style={{background:'#f0fdf4', color:'#16a34a', padding:'2px 8px', borderRadius:'12px', fontSize:'13px'}}>{p.rating} ★</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Home