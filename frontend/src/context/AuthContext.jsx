import { createContext, useContext, useEffect, useState } from 'react';
import { request } from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user,setUser] = useState(null), [loading,setLoading] = useState(true);
  useEffect(() => { if (localStorage.getItem('findit_token')) request('/auth/me').then(d=>setUser(d.user)).catch(()=>localStorage.removeItem('findit_token')).finally(()=>setLoading(false)); else setLoading(false); }, []);
  async function login(email,password) { const d=await request('/auth/login',{method:'POST',body:JSON.stringify({email,password})}); localStorage.setItem('findit_token',d.token); setUser(d.user); }
  async function register(name,email,password) { const d=await request('/auth/register',{method:'POST',body:JSON.stringify({name,email,password})}); localStorage.setItem('findit_token',d.token); setUser(d.user); }
  function logout() { localStorage.removeItem('findit_token'); setUser(null); }
  return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
