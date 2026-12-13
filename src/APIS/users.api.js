import api from "./axios";

export const fetchUser = ()=>api.get('/users/all');
export const addUser = (payload)=>api.post('/users/add',payload);
export const getUser = (id)=>api.get(`/users/${id}`);
export const updateUser = (id,payload)=>api.patch(`/users/${id}`,payload);
export const deleteUser = (id)=>api.delete(`/users/${id}`);
