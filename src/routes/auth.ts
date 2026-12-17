import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../db";
const router = Router();
router.post("/register", async (req, res, next) => { try {
 const i = z.object({name:z.string().min(2).max(80),email:z.email(),password:z.string().min(10).max(128),workspaceName:z.string().min(2).max(100)}).parse(req.body);
 const email=i.email.toLowerCase(); if(await prisma.user.findUnique({where:{email}})) return res.status(409).json({error:"Email already registered"});
 const hash=await bcrypt.hash(i.password,12); const r=await prisma.$transaction(async tx=>{const user=await tx.user.create({data:{name:i.name,email,passwordHash:hash}});const workspace=await tx.workspace.create({data:{name:i.workspaceName}});await tx.membership.create({data:{userId:user.id,workspaceId:workspace.id,role:"OWNER"}});return {user,workspace};});
 const token=jwt.sign({userId:r.user.id,workspaceId:r.workspace.id,role:"OWNER"},process.env.JWT_SECRET!,{expiresIn:(process.env.JWT_EXPIRES_IN||"8h") as jwt.SignOptions["expiresIn"]});
 res.status(201).json({token,user:{id:r.user.id,name:r.user.name,email:r.user.email},workspace:{id:r.workspace.id,name:r.workspace.name}});
 } catch(e){next(e)} });
router.post("/login", async(req,res,next)=>{try{
 const i=z.object({email:z.email(),password:z.string().min(1)}).parse(req.body);const u=await prisma.user.findUnique({where:{email:i.email.toLowerCase()},include:{memberships:{include:{workspace:true},take:1}}});
 if(!u||!(await bcrypt.compare(i.password,u.passwordHash))) return res.status(401).json({error:"Invalid email or password"});const m=u.memberships[0];if(!m)return res.status(403).json({error:"No workspace membership"});
 const token=jwt.sign({userId:u.id,workspaceId:m.workspaceId,role:m.role},process.env.JWT_SECRET!,{expiresIn:(process.env.JWT_EXPIRES_IN||"8h") as jwt.SignOptions["expiresIn"]});res.json({token,user:{id:u.id,name:u.name,email:u.email},workspace:{id:m.workspace.id,name:m.workspace.name},role:m.role});
 }catch(e){next(e)}});
export default router;
