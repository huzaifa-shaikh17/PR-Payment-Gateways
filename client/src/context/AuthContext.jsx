import {createContext,useContext,useEffect,useState} from 'react';
import {api} from '../api/client';
const C=createContext(null);
export function AuthProvider({children}){
  const[user,setUser]=useState(null),[ready,setReady]=useState(false),[authenticated,setAuthenticated]=useState(false);
  useEffect(()=>{api('/auth/me').then(d=>{setUser(d.user);setAuthenticated(true)}).catch(()=>{setUser(null);setAuthenticated(false)}).finally(()=>setReady(true))},[]);
  async function login(email,password){const d=await api('/auth/login',{method:'POST',body:JSON.stringify({email,password})});setUser(d.user);setAuthenticated(true);return d.user}
  async function register(name,email,password){const d=await api('/auth/register',{method:'POST',body:JSON.stringify({name,email,password})});setUser(d.user);setAuthenticated(true);return d.user}
  async function logout(){try{await api('/auth/logout',{method:'POST'})}finally{setAuthenticated(false);setUser(null)}}
  return <C.Provider value={{token:authenticated?'session':null,user,ready,login,register,logout}}>{children}</C.Provider>
}
export const useAuth=()=>useContext(C);
