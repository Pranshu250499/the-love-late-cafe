import {useState,useEffect} from "react";
import "./admin-ui.css";
const API=import.meta.env.VITE_API_URL||"http://localhost:5000/api";
export default function Admin(){
 const [token,setToken]=useState(sessionStorage.getItem("loveAdmin")||"");
 const [password,setPassword]=useState("");
 const [bookings,setBookings]=useState([]);
 const [date,setDate]=useState("");
 const [status,setStatus]=useState("");
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(false);
 const [refresh,setRefresh]=useState(0);
 const [busy,setBusy]=useState("");
 async function request(path,options={}){
  const r=await fetch(API+"/admin"+path,{...options,headers:{"Content-Type":"application/json",...(options.headers||{}),...(token?{Authorization:"Bearer "+token}:{})}});
  const d=await r.json();if(!r.ok)throw Error(d.message);return d;
 }
 async function login(e){
  e.preventDefault();setError("");
  try{const d=await request("/login",{method:"POST",body:JSON.stringify({password})});sessionStorage.setItem("loveAdmin",d.token);setToken(d.token);setPassword("");}
  catch(e){setError(e.message);}
 }
 useEffect(()=>{
  if(!token)return;
  let active=true;setLoading(true);setError("");
  const q=new URLSearchParams();if(date)q.set("date",date);if(status)q.set("status",status);
  request("/bookings?"+q).then(d=>{if(active)setBookings(d)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});
  return ()=>{active=false};
 },[token,date,status,refresh]);
 async function resend(id){setError("");setBusy(id);try{const b=await request("/bookings/"+id+"/resend-email",{method:"POST"});setBookings(old=>old.map(x=>x._id===id?b:x));}catch(e){setError(e.message);}finally{setBusy("");}}
 async function update(id,status){
  setError("");setBusy(id);
  try{const b=await request("/bookings/"+id,{method:"PATCH",body:JSON.stringify({status})});setBookings(old=>old.map(x=>x._id===id?b:x).filter(x=>!statusFilter||x.status===statusFilter));}
  catch(e){setError(e.message);}
  finally{setBusy("");}
 }
 const statusFilter=status;
 function logout(){sessionStorage.removeItem("loveAdmin");setToken("");setBookings([]);setError("");}

 const counts=bookings.reduce((a,b)=>{if(a[b.status]!==undefined)a[b.status]++;return a},{pending:0,confirmed:0,cancelled:0});
 const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(n)||0);
 const total=bookings.filter(b=>b.paymentStatus==="demo_paid").reduce((a,b)=>a+(Number(b.finalPrice)||0),0);
 const shownDate=d=>{if(!d)return "—";const x=new Date(d);return Number.isNaN(x.getTime())?String(d):x.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});};
 if(!token)return <main className="love-admin"><section className="love-admin-panel love-admin-login"><p className="love-admin-kicker">The Love Late · Café management</p><h1>Welcome back</h1><p className="love-admin-sub" style={{marginBottom:24}}>Sign in to manage reservations.</p><form onSubmit={login}><label htmlFor="admin-password">Admin password</label><input id="admin-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="love-admin-button" type="submit">Sign in</button>{error&&<p className="love-admin-alert" role="alert">{error}</p>}</form><p style={{marginTop:20}}><a href="/">← Back to café</a></p></section></main>;
 return <main className="love-admin">
  <header className="love-admin-header"><div><p className="love-admin-kicker">The Love Late · Café management</p><h1>Reservations</h1><p className="love-admin-sub">Manage your guests and table bookings.</p></div><div className="love-admin-actions"><a href="/">← Café website</a><button className="love-admin-button secondary" onClick={logout}>Sign out</button></div></header>
  <section className="love-admin-stats">{[["pending","Pending"],["confirmed","Confirmed"],["cancelled","Cancelled"]].map(([key,label])=><article className={"love-admin-stat "+key} key={key}><span>{label}</span><strong>{counts[key]}</strong><small className="love-admin-sub">Bookings</small></article>)}<article className="love-admin-stat revenue"><span>Demo payments recorded</span><strong>{money(total)}</strong><small className="love-admin-sub">Simulated only — not revenue</small></article></section>
  <section className="love-admin-panel"><div className="love-admin-header" style={{marginBottom:0}}><div><h2>Booking list</h2><p className="love-admin-sub">Counts and total reflect the current filters, up to 500 records.</p></div><button className="love-admin-button secondary" onClick={()=>setRefresh(n=>n+1)}>Refresh</button></div>
  <div className="love-admin-filters"><div className="love-admin-field"><label htmlFor="admin-date">Booking date</label><input id="admin-date" type="date" value={date} onChange={e=>setDate(e.target.value)}/></div><div className="love-admin-field"><label htmlFor="admin-status">Booking status</label><select id="admin-status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option></select></div><button className="love-admin-button secondary" onClick={()=>{setDate("");setStatus("");}}>Clear filters</button></div>
  {loading&&<p className="love-admin-sub">Loading reservations…</p>}{error&&<div className="love-admin-alert" role="alert">{error}<button className="love-admin-button secondary" style={{marginLeft:10}} onClick={logout}>Sign in again</button></div>}
  {!loading&&!error&&!bookings.length&&<p className="love-admin-sub">No reservations found for these filters.</p>}
  {!loading&&!error&&<div className="love-admin-list">{bookings.map(b=><article key={b._id} className="love-admin-panel love-admin-card"><div><h2>{b.name} · Table {b.tableId}</h2><p>{shownDate(b.date)} at {b.time}</p><p>Phone: {b.phone}</p>{b.email&&<p>Email: {b.email}</p>}<p>Booking total: {money(b.finalPrice)}</p><p>Demo payment: {b.paymentStatus==="demo_paid"?"Successful (simulated)":b.paymentStatus==="demo_failed"?"Failed (simulated)":"Legacy / no payment record"}</p>{b.demoTransactionId&&<p>Demo transaction ID: {b.demoTransactionId}</p>}{b.email&&<p>Email status: {b.emailStatus||"not_sent"}</p>}{b.birthday&&<small>Birthday discount requested — verify ID at café.</small>}</div><div><span className={"love-admin-status "+b.status}>{b.status}</span>{b.status==="pending"&&<div className="love-admin-actions"><button className="love-admin-button" disabled={!!busy} onClick={()=>update(b._id,"confirmed")}>{busy===b._id?"Updating…":"Confirm"}</button><button className="love-admin-button danger" disabled={!!busy} onClick={()=>{if(window.confirm("Cancel this reservation?"))update(b._id,"cancelled")}}>Cancel booking</button></div>}{b.status==="confirmed"&&b.paymentStatus==="demo_paid"&&b.email&&b.emailStatus==="failed"&&<button className="love-admin-button secondary" disabled={!!busy} onClick={()=>resend(b._id)}>Retry confirmation email</button>}</div></article>)}</div>}
  </section><p className="love-admin-sub" style={{marginTop:24}}>Only pending bookings can be confirmed or cancelled. All payment results are simulated. No real money is collected.</p>
 </main>;
}
