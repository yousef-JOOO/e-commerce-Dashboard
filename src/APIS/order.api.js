import api from "./axios";

// Get all orders
export const fetchOrders = () => api.get("/orders/my");

// Get single order
export const getOrder = (id) => api.get(`/orders/my/${id}`);

// get orders Admin
export const fetchOrdersAdmin = (params) => api.get("/orders/admin", { params });

// Create order
export const createOrder = (payload) => api.post("/orders", payload);

// Update order
export const updateOrder = (id, payload) => api.patch(`/orders/${id}`, payload);

// Delete order
export const deleteOrder = (id) => api.delete(`/orders/${id}`);
