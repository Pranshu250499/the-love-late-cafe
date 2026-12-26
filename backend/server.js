require("dotenv").config();
const express = require("express");
const crypto = require("node:crypto");
const mongoose = require("mongoose");
const cors = require("cors");
const mailer = require("./mailer");
const app = express();
const orderApi = require("./order-api");
app.use(cors({origin: process.env.CLIENT_URL || "http://localhost:5173"}));
app.use(express.json());
app.use("/api", orderApi);

const tables = [
 ...Array.from({length:15},(_,i)=>({id:`C${i+1}`,seats:2,price:500})),
 ...Array.from({length:3},(_,i)=>({id:`G${i+1}`,seats:4,price:1000})),
 ...Array.from({length:3},(_,i)=>({id:`L${i+1}`,seats:6,price:1500}))
];
const times = Array.from({length:10},(_,i)=>`${String(i+12).padStart(2,"0")}:00`);

const bookingSchema = new mongoose.Schema({
 tableId:{type:String,required:true}, date:{type:String,required:true},
 time:{type:String,required:true}, name:{type:String,required:true},
 phone:{type:String,required:true}, email:{type:String,lowercase:true,trim:true},
 emailStatus:{type:String,enum:["not_sent","sending","sent","failed"],default:"not_sent"}, birthday:{type:Boolean,default:false},
 basePrice:Number, discount:Number, finalPrice:Number,
 paymentStatus:{type:String,enum:["demo_paid","demo_failed"],default:"demo_paid"},
 demoTransactionId:{type:String,unique:true,sparse:true},
 status:{type:String,enum:["pending","confirmed","cancelled"],default:"pending"}
},{timestamps:true});
// A unique active reservation prevents simultaneous requests for the same slot.
bookingSchema.index({tableId:1,date:1,time:1},{unique:true,partialFilterExpression:{status:{$in:["pending","confirmed"]}}});
const Booking=mongoose.model("Booking",bookingSchema);
app.use("/api/admin",require("./admin-api")(Booking,mailer));
app.get("/api/receipts/:id/:token",async(req,res)=>{
 if(!mailer.configured())return res.status(503).json({message:"Receipt service not configured."});
 try{if(!mailer.verify(req.params.id,req.params.token))return res.sendStatus(403);const b=await Booking.findById(req.params.id);if(!b||b.paymentStatus!=="demo_paid")return res.sendStatus(404);const pdf=await mailer.receipt(b);res.setHeader("Content-Type","application/pdf");res.setHeader("Content-Disposition",`attachment; filename="Love-Late-${b._id}.pdf"`);res.send(pdf);}catch{res.sendStatus(400);}
});
function validSlot(date,time){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date||"") || !times.includes(time)) return false;
 const d=new Date(date+"T00:00:00Z");
 if(isNaN(d.getTime()) || d.toISOString().slice(0,10)!==date) return false;
 const now=new Date();
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
 const slot=new Date(date+"T"+time+":00+05:30");
 return date>=today && slot>now;
}
app.get("/api/health",(_,res)=>res.json({ok:true}));
app.get("/api/tables",async(req,res)=>{
 const {date,time}=req.query;
 if(!validSlot(date,time)) return res.status(400).json({message:"Choose a valid future date and time."});
 try{
  const active=await Booking.find({date,time,status:{$in:["pending","confirmed"]}}).select("tableId -_id").lean();
  const unavailable=new Set(active.map(b=>b.tableId));
  res.json(tables.map(t=>({...t,available:!unavailable.has(t.id)})));
 }catch(e){res.status(500).json({message:"Could not load tables."});}
});
app.post("/api/bookings",async(req,res)=>{
 const {tableId,date,time,name,phone,email,birthday,demoOutcome}=req.body;
 const table=tables.find(t=>t.id===tableId);
 if(!["success","failure"].includes(demoOutcome)) return res.status(400).json({message:"Choose a demo payment outcome."});
 if(!table||!validSlot(date,time)||typeof name!=="string"||name.trim().length<2||!/^[6-9]\d{9}$/.test(phone||"")||typeof email!=="string"||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  return res.status(400).json({message:"Enter a valid name, Indian mobile number, table, date and time."});
 const discount=birthday===true?30:20;
 try{
  const b=await Booking.create({tableId,date,time,name:name.trim(),phone,email:email.trim().toLowerCase(),birthday:birthday===true,basePrice:table.price,discount,finalPrice:Math.round(table.price*(100-discount)/100),paymentStatus:demoOutcome==="success"?"demo_paid":"demo_failed",status:demoOutcome==="success"?"pending":"cancelled",demoTransactionId:"DEMO-"+crypto.randomUUID()});
  res.status(201).json({id:b._id,tableId,date,time,finalPrice:b.finalPrice,status:b.status,paymentStatus:b.paymentStatus,demoTransactionId:b.demoTransactionId,...(demoOutcome==="success"&&mailer.configured()?{receiptToken:mailer.token(b._id)}:{})});
 }catch(e){
  if(e.code===11000)return res.status(409).json({message:"This table is no longer available. Please choose another."});
  res.status(500).json({message:"Booking could not be saved. Please try again."});
 }
});
async function start(){
 if(!process.env.MONGODB_URI)throw new Error("Set MONGODB_URI in backend/.env");
 await mongoose.connect(process.env.MONGODB_URI);
 await Booking.init();
 app.listen(process.env.PORT||5000,()=>console.log("Love Late API running"));
}
start().catch(e=>{console.error(e);process.exit(1)});
