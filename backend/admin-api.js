const router=require("express").Router();
const jwt=require("jsonwebtoken");
const crypto=require("node:crypto");
module.exports=(Booking,mailer)=>{
 async function deliver(id){
  const b=await Booking.findOneAndUpdate({_id:id,status:"confirmed",paymentStatus:"demo_paid",email:{$exists:true,$ne:null},emailStatus:{$nin:["sent","sending"]}},{$set:{emailStatus:"sending"}},{new:true});
  if(!b)return null;
  try{await mailer.send(b);return await Booking.findByIdAndUpdate(id,{$set:{emailStatus:"sent"}},{new:true});}
  catch(e){console.error("Confirmation email:",e.message);return await Booking.findByIdAndUpdate(id,{$set:{emailStatus:"failed"}},{new:true});}
 }
 const attempts=new Map();
 const secret=process.env.ADMIN_JWT_SECRET, stored=process.env.ADMIN_PASSWORD_HASH;
 if(!secret||!stored)throw Error("Run npm run setup-admin before starting the backend.");
 function auth(req,res,next){
  try{const token=req.get("Authorization")?.replace(/^Bearer /,"");if(jwt.verify(token,secret).role!=="admin")throw Error();next();}
  catch{return res.status(401).json({message:"Please log in again."});}
 }
 router.post("/login",(req,res)=>{
  const key=req.ip, a=attempts.get(key)||{count:0,until:0};
  if(a.until>Date.now())return res.status(429).json({message:"Too many attempts. Try again in 15 minutes."});
  const [salt,hash]=stored.split(":");
  if(typeof req.body.password!=="string"||req.body.password.length>256||!salt||!hash)return res.status(401).json({message:"Invalid credentials."});
  const actual=crypto.scryptSync(req.body.password,salt,64), expected=Buffer.from(hash,"hex");
  if(expected.length!==actual.length||!crypto.timingSafeEqual(actual,expected)){
   a.count++;if(a.count>=5){a.until=Date.now()+900000;a.count=0;}attempts.set(key,a);
   return res.status(401).json({message:"Invalid credentials."});
  }
  attempts.delete(key);
  res.json({token:jwt.sign({role:"admin"},secret,{expiresIn:"8h"})});
 });
 router.use(auth);
 router.get("/bookings",async(req,res)=>{
  try{
   const filter={};
   if(req.query.date)filter.date=req.query.date;
   if(req.query.status)filter.status=req.query.status;
   const bookings=await Booking.find(filter).sort({date:1,time:1}).limit(500).lean();
   res.json(bookings);
  }catch{return res.status(500).json({message:"Could not load reservations."});}
 });
 router.post("/bookings/:id/resend-email",async(req,res)=>{
  try{const b=await deliver(req.params.id);if(!b)return res.status(409).json({message:"Email already sent, being sent, or no email is available."});res.json(b);}catch{return res.status(400).json({message:"Could not retry email."});}
 });
 router.patch("/bookings/:id",async(req,res)=>{
  if(!["confirmed","cancelled"].includes(req.body.status))return res.status(400).json({message:"Invalid status."});
  try{
   const b=await Booking.findOneAndUpdate({_id:req.params.id,status:"pending",...(req.body.status==="confirmed"?{paymentStatus:"demo_paid"}:{})},{$set:{status:req.body.status}},{new:true});
   if(!b)return res.status(409).json({message:"This booking is no longer pending."});
   if(req.body.status==="confirmed"&&b.email){const updated=await deliver(b._id);return res.json(updated||b);}
   res.json(b);
  }catch{return res.status(400).json({message:"Could not update reservation."});}
 });
 return router;
};
