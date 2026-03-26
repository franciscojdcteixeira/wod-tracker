
import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [view, setView] = useState("calendar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [data, setData] = useState({});
  const today = new Date().toISOString().slice(0,10);

  const login = async () => {
    const res = await axios.post(API+"/login",{email,password});
    localStorage.setItem("token",res.data.token);
    setToken(res.data.token);
  };

  const register = async () => {
    await axios.post(API+"/register",{email,password});
    alert("Created!");
  };

  const load = async () => {
    const res = await axios.get(API+"/wod",{headers:{Authorization:token}});
    const d={};
    res.data.forEach(x=>d[x.date]=x);
    setData(d);
  };

  const saveToday = async () => {
    await axios.post(API+"/wod",{
      date: today,
      wod:{type:"For Time"},
      result:{score:"10:00"}
    },{headers:{Authorization:token}});
    load();
  };

  useEffect(()=>{ if(token) load(); },[token]);

  if(!token){
    return (
      <div style={{padding:20}}>
        <h2>Login</h2>
        <input placeholder="email" onChange={e=>setEmail(e.target.value)}/><br/><br/>
        <input type="password" placeholder="password" onChange={e=>setPassword(e.target.value)}/><br/><br/>
        <button onClick={login}>Login</button>
        <button onClick={register}>Register</button>
      </div>
    );
  }

  return (
    <div style={{paddingBottom:70}}>
      <h2 style={{padding:16}}>WOD Mobile</h2>

      {view==="calendar" && (
        <div style={{padding:16}}>
          <button onClick={saveToday}>Quick Add Today</button>
          <pre style={{fontSize:10}}>{JSON.stringify(data,null,2)}</pre>
        </div>
      )}

      {view==="profile" && (
        <div style={{padding:16}}>
          <button onClick={()=>{localStorage.removeItem("token");setToken(null)}}>Logout</button>
        </div>
      )}

      <div style={{
        position:"fixed",
        bottom:0,left:0,right:0,
        height:60,
        background:"#111",
        display:"flex",
        justifyContent:"space-around",
        alignItems:"center"
      }}>
        <button onClick={()=>setView("calendar")}>📅</button>
        <button onClick={()=>setView("profile")}>👤</button>
      </div>
    </div>
  );
}
