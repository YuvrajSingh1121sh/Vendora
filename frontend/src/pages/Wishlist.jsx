import { useNavigate } from "react-router-dom";

function Wishlist({ wishlist, removeFromWishlist, addToCart }) {
  const navigate = useNavigate();

  return (
    <div style={{ padding: "20px" }}>
      <h1>Your Wishlist</h1>
      {wishlist.length === 0 ? (
        <p>Wishlist is empty</p>
      ) : (
        wishlist.map((item) => (
          <div key={item.id}>
            <h3>{item.name}</h3>
            <p>₹{item.price}</p>
            <button onClick={() => addToCart(item)}>Add to Cart</button>
            <button onClick={() => removeFromWishlist(item.id)}>Remove</button>
          </div>
        ))
      )}
      <button onClick={() => navigate("/products")}>Continue Shopping</button>
    </div>
  );
}

export default Wishlist;