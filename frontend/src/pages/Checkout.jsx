import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Checkout({ cart }) {
  const [form, setForm] = useState({ name: "", phone: "", address: "", payment: "COD" });
  const navigate = useNavigate();
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const placeOrder = (e) => {
    e.preventDefault();
    alert("Order placed successfully!");
    navigate("/");
  };

  if (cart.length === 0) return <h2 style={{ padding: "20px" }}>Cart is empty</h2>;

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "auto" }}>
      <h1>Checkout</h1>
      {cart.map((item) => (
        <p key={item.id}>{item.name} x {item.qty} = ₹{item.price * item.qty}</p>
      ))}
      <h3>Total: ₹{total}</h3>
      <form onSubmit={placeOrder}>
        <input name="name" placeholder="Full Name" required onChange={handleChange} /><br /><br />
        <input name="phone" placeholder="Phone Number" required onChange={handleChange} /><br /><br />
        <textarea name="address" placeholder="Full Address" required onChange={handleChange} /><br /><br />
        <select name="payment" onChange={handleChange}>
          <option value="COD">Cash on Delivery</option>
          <option value="UPI">UPI</option>
        </select><br /><br />
        <button type="submit">Place Order</button>
      </form>
    </div>
  );
}

export default Checkout;