import api from "./axios";

// Get cart
export const fetchCart = () => api.get("/cart");

// Add product to cart
export const addToCart = (payload) => api.post("/cart", payload);

// Update cart item
export const updateCartItem = (id, payload) =>
  api.patch(`/cart/${id}`, payload);

// Remove item from cart
export const removeCartItem = (id) => api.delete(`/cart/${id}`);

// Clear cart
export const clearCart = () => api.delete("/cart");



export async function getActiveCarts() {
  const { data } = await api.get("/carts");
  return data;
}