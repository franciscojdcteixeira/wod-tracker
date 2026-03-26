
const express=require("express");
const cors=require("cors");
const mongoose=require("mongoose");
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
require("dotenv").config();

const app=express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI).then(()=>console.log("DB"));

const User=mongoose.model("User",{email:String,password:String});
const Wod=mongoose.model("Wod",{userId:String,date:String,wod:Object,result:Object});

function auth(req,res,next){
  const token=req.headers.authorization;
  if(!token) return res.sendStatus(401);
  try{
    req.user=jwt.verify(token,process.env.JWT_SECRET);
    next();
  }catch{res.sendStatus(403);}
}

app.post("/register",async(req,res)=>{
  const hash=await bcrypt.hash(req.body.password,10);
  await User.create({email:req.body.email,password:hash});
  res.sendStatus(200);
});

app.post("/login",async(req,res)=>{
  const u=await User.findOne({email:req.body.email});
  if(!u) return res.sendStatus(401);
  const ok=await bcrypt.compare(req.body.password,u.password);
  if(!ok) return res.sendStatus(401);
  res.json({token:jwt.sign({id:u._id},process.env.JWT_SECRET)});
});

app.get("/wod",auth,async(req,res)=>{
  res.json(await Wod.find({userId:req.user.id}));
});

app.post("/wod",auth,async(req,res)=>{
  await Wod.findOneAndUpdate(
    {userId:req.user.id,date:req.body.date},
    {wod:req.body.wod,result:req.body.result},
    {upsert:true}
  );
  res.sendStatus(200);
});

app.listen(5000);
