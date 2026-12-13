import { Router } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import {getUserByEmail,createUser,getProfileByUserId,createProfile,getUserById} from '../db/index.js'
const router = Router()
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET ausente ou curta demais: configure a variável de ambiente (mín. 16 caracteres)')
  }
  return secret
}
const registerSchema=z.object({email:z.string().email('Email inválido'),password:z.string().min(6,'Senha deve ter no mínimo 6 caracteres'),name:z.string().min(2,'Nome deve ter no mínimo 2 caracteres'),age:z.preprocess(v=>v===''?undefined:v,z.enum(['6-10','11-14','15-17']).optional()),grade:z.string().trim().max(40).optional(),termsAccepted:z.boolean().optional()})
const loginSchema=z.object({email:z.string().email('Email inválido'),password:z.string().min(1,'Senha é obrigatória')})
router.post('/register',async(req,res)=>{try{const body=registerSchema.parse(req.body);const existingUser=await getUserByEmail(body.email);if(existingUser)return res.status(400).json({message:'Email já cadastrado'});const passwordHash=await bcrypt.hash(body.password,10);const user=await createUser(body.email.toLowerCase(),passwordHash);const profile=await createProfile(user.id,body.name,body.age||'11-14',body.grade||'');const token=jwt.sign({userId:user.id,email:user.email},getJwtSecret(),{expiresIn:'7d'});res.json({token,user:{id:user.id,email:user.email},profile})}catch(error){if(error instanceof z.ZodError)return res.status(400).json({message:error.errors[0].message});console.error('Register error:',error);res.status(500).json({message:'Erro ao criar conta'})}})
router.post('/login',async(req,res)=>{try{const body=loginSchema.parse(req.body);const user=await getUserByEmail(body.email);if(!user)return res.status(401).json({message:'Email ou senha incorretos'});const validPassword=await bcrypt.compare(body.password,user.password_hash);if(!validPassword)return res.status(401).json({message:'Email ou senha incorretos'});const profile=await getProfileByUserId(user.id);const token=jwt.sign({userId:user.id,email:user.email},getJwtSecret(),{expiresIn:'7d'});res.json({token,user:{id:user.id,email:user.email},profile})}catch(error){if(error instanceof z.ZodError)return res.status(400).json({message:error.errors[0].message});console.error('Login error:',error);res.status(500).json({message:'Erro ao fazer login'})}})
export async function authMiddleware(req:any,res:any,next:any){const authHeader=req.headers.authorization;if(!authHeader||!authHeader.startsWith('Bearer '))return res.status(401).json({message:'Token não fornecido'});const token=authHeader.split(' ')[1];try{const decoded=jwt.verify(token,getJwtSecret()) as{userId:string;email?:string};req.userId=decoded.userId;if(decoded.email)req.userEmail=decoded.email.toLowerCase();else{const user=await getUserById(decoded.userId);if(!user)return res.status(401).json({message:'Usuário não encontrado'});req.userEmail=user.email.toLowerCase()}next()}catch(error){if(error instanceof Error&&error.message.startsWith('JWT_SECRET')){console.error(error.message);return res.status(500).json({message:'Servidor mal configurado'})}return res.status(401).json({message:'Token inválido'})}}
export default router