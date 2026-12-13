import api from "./axios";

export const login = (payload)=>api.post('/auth/login',payload);
export const logout = ()=>api.post('/auth/logout');
export const getme = ()=>api.get('/auth/me');



