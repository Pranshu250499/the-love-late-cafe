import {useState,useEffect} from "react";
const API=import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const slots=Array.from({length:10},(_,i)=>`${String(i+12).padStart(2,"0")}:00`);
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
export default function Booking(){
 const [tables,setTables]=useState([]),[table,setTable]=useState(null),[date,setDate]=useState(""),[time,setTime]=useState(""),[name,setName]=useState(""),[phone,setPhone]=useState(""),[email,setEmail]=useState(""),[birthday,setBirthday]=useState(false),[result,setResult]=useState(null),[error,setError]=useState(""),[loading,setLoading]=useState(false),[submitting,setSubmitting]=useState(false),[checkout,setCheckout]=useState(false);
 const load=async()=>{
  const r=await fetch(`${API}/tables?date=${date}&time=${time}`);
  const data=await r.json();
  if(!r.ok)throw Error(data.message);
  setTables(data);return data;
 };
 useEffect(()=>{
  setTable(null);setTables([]);setError("");
  if(!date||!time)return;
  let active=true;const controller=new AbortController();setLoading(true);
  fetch(`${API}/tables?date=${date}&time=${time}`,{signal:controller.signal}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.message);return d}).then(d=>{if(active)setTables(d)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});
  return ()=>{active=false;controller.abort()};
 },[date,time]);
 async function submit(e,demoOutcome){
  e?.preventDefault();if(!table||submitting)return;
  if(!demoOutcome){setError("");setCheckout(true);return;}
  setSubmitting(true);setError("");
  try{
   const r=await fetch(`${API}/bookings`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({tableId:table.id,date,time,name,phone,email,birthday,demoOutcome})});
   const data=await r.json();if(!r.ok)throw Error(data.message);setResult(data);setCheckout(false);
  }catch(e){setError(e.message);try{await load()}catch{}}
  finally{setSubmitting(false)}
 }
 const discount=birthday?30:20;
 const amount=table?Math.round(table.price*(100-discount)/100):0;
 if(result){
 const paid=result.paymentStatus==="demo_paid";
 return <section className="page-container centered-page"><h1>{paid?"Demo payment successful!":"Demo payment failed"}</h1><p>Thank you, {name}.</p><p>Table {result.tableId} • {result.date} • {result.time}</p><p>Demo amount: ₹{result.finalPrice}</p><p>Transaction ID: {result.demoTransactionId}</p><p>{paid?"Reservation requested and awaiting admin confirmation.":"No reservation was held. You can try again."}</p><p><strong>TEST MODE — No real money was charged.</strong></p>{paid&&<p>{result.receiptToken?<a className="secondary-button" href={`${API}/receipts/${result.id}/${result.receiptToken}`} download>Download reservation PDF</a>:"PDF receipt unavailable until email service is configured."}</p>}{paid&&<p>Confirmation email will be sent to {email} after admin approval.</p>}<button className="primary-button" onClick={()=>{setResult(null);if(paid){setTable(null);setName("");setPhone("");setEmail("");setBirthday(false);}load().catch(()=>{})}}>{paid?"Book another table":"Try again"}</button></section>;
 }
 if(checkout)return <section className="page-container centered-page"><div className="glass-card booking-form"><h1>Demo Payment Checkout</h1><p><strong>TEST MODE — No real money is collected.</strong></p><p>Table {table.id} · {date} · {time}</p><h2>Demo amount: ₹{amount}</h2><p>Choose a simulated outcome:</p>{error&&<p role="alert">{error}</p>}<button type="button" className="primary-button full-button" disabled={submitting} onClick={()=>submit(null,"success")}>{submitting?"Processing…":"Simulate successful payment"}</button><button type="button" className="secondary-button full-button" disabled={submitting} onClick={()=>submit(null,"failure")}>Simulate failed payment</button><button type="button" className="secondary-button full-button" disabled={submitting} onClick={()=>setCheckout(false)}>Back to booking</button></div></section>;
 return <section className="page-container"><p className="eyebrow">MAKE A BEAUTIFUL MEMORY</p><h1>Book Your Table</h1><p>Choose a date and time to see availability.</p><div className="booking-layout"><div><h2>Café Floor Plan</h2><div className="legend"><span>🟢 Available</span><span>🟡 Selected</span><span>🔴 Unavailable</span></div>{loading&&<p>Loading tables…</p>}{[2,4,6].map(seats=><div className="table-section" key={seats}><h3>{seats===2?"Couples Tables":`${seats} Person Tables`}</h3><div className="table-grid">{tables.filter(t=>t.seats===seats).map(t=><button type="button" key={t.id} disabled={!t.available} onClick={()=>setTable(t)} className={`table-button ${table?.id===t.id?"selected-table":""}`} style={!t.available?{background:"#991b1b",opacity:.6,cursor:"not-allowed"}:{}}><strong>{t.id}</strong><small>{t.seats} seats</small></button>)}</div></div>)}</div><form className="glass-card booking-form" onSubmit={submit}><h2>Reservation Details</h2><label>Booking Date</label><input type="date" min={today()} value={date} onChange={e=>setDate(e.target.value)} required/><label>Booking Time</label><select value={time} onChange={e=>setTime(e.target.value)} required><option value="">Select time</option>{slots.map(t=><option key={t} value={t}>{t}</option>)}</select><label>Full Name</label><input value={name} onChange={e=>setName(e.target.value)} required/><label>Phone Number</label><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10-digit Indian mobile number" required/><label>Email Address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/><label className="birthday-option"><input type="checkbox" checked={birthday} onChange={e=>setBirthday(e.target.checked)}/>Birthday celebration — 30% OFF</label>{birthday&&<p className="verification-note">Subject to ID verification at the café. Do not upload Aadhaar details here.</p>}<div className="price-summary"><p>Table: {table?.id||"Not selected"}</p><p>Booking charge: ₹{table?.price||0}</p><p>Discount: {discount}%</p><h2>Total: ₹{amount}</h2></div>{error&&<p role="alert" style={{color:"#ef4444"}}>{error}</p>}<button type="submit" disabled={!table||submitting} className="primary-button full-button">{submitting?"Processing…":"Continue to Demo Payment"}</button></form></div></section>;
}
