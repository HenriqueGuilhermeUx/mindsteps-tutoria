import { Router } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import {getUserByEmail,createUser,getProfileByUserId,createProfile,getUserById,supabase} from '../db/index.js'
import crypto from 'node:crypto'
import {legacyAgeGroup,requiresGuardianConsent,GUARDIAN_CONSENT_TEXT_VERSION,type AgeBand} from '../services/ageBand.js'
const router = Router()
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET ausente ou curta demais: configure a variável de ambiente (mín. 16 caracteres)')
  }
  return secret
}
const registerSchema=z.object({email:z.string().email('Email inválido'),password:z.string().min(6,'Senha deve ter no mínimo 6 caracteres'),name:z.string().min(2,'Nome deve ter no mínimo 2 caracteres'),age:z.preprocess(v=>v===''?undefined:v,z.enum(['6-10','11-14','15-17']).optional()),grade:z.string().trim().max(40).optional(),termsAccepted:z.boolean().optional(),ageBand:z.enum(['under_13','13_15','16_17','18_plus','unknown']).optional(),ageBandSource:z.enum(['play_age_signals','declared','school','unknown']).optional(),guardian:z.object({name:z.string().trim().min(2),email:z.string().email('E-mail do responsável inválido')}).optional()})
const loginSchema=z.object({email:z.string().email('Email inválido'),password:z.string().min(1,'Senha é obrigatória')})
router.post('/register',async(req,res)=>{try{const body=registerSchema.parse(req.body);const ageBand:AgeBand=body.ageBand||'unknown';const ageBandSource=body.ageBandSource||(body.ageBand?'declared':'unknown');
if(requiresGuardianConsent(ageBand)&&!body.guardian)return res.status(400).json({message:'Para menor de 13 anos, informe nome e e-mail do responsável para confirmação.'});
const existingUser=await getUserByEmail(body.email);if(existingUser)return res.status(400).json({message:'Email já cadastrado'});
const passwordHash=await bcrypt.hash(body.password,10);const user=await createUser(body.email.toLowerCase(),passwordHash);
// Sem faixa conhecida: grupo legado mais restritivo (fail closed), nunca '11-14' presumido.
const guardianStatus=requiresGuardianConsent(ageBand)?'pending':'not_required';
const profile=await createProfile(user.id,body.name,body.age||legacyAgeGroup(ageBand),body.grade||'',{ageBand,ageBandSource,guardianStatus});
let guardianConsent:any=undefined;
if(guardianStatus==='pending'&&body.guardian){guardianConsent=await createGuardianConsent(user.id,body.guardian,body.name)}
const token=jwt.sign({userId:user.id,email:user.email},getJwtSecret(),{expiresIn:'7d'});
res.json({token,user:{id:user.id,email:user.email},profile,guardianConsent})}catch(error){if(error instanceof z.ZodError)return res.status(400).json({message:error.errors[0].message});console.error('Register error:',error);res.status(500).json({message:'Erro ao criar conta'})}})
// Consentimento do responsável (<13): token com hash, expiração e registro demonstrável.
// Envio por e-mail só acontece se RESEND_API_KEY + GUARDIAN_CONSENT_FROM estiverem
// configurados; sem isso o consentimento fica 'pending' com dispatch='not_configured'
// (nunca fingimos que o e-mail saiu) e a conta segue limitada.
async function createGuardianConsent(studentUserId:string,guardian:{name:string;email:string},studentName:string){
const rawToken=crypto.randomBytes(32).toString('hex');const tokenHash=crypto.createHash('sha256').update(rawToken).digest('hex');
const expiresAt=new Date(Date.now()+7*86400000).toISOString();
const{error}=await supabase.from('mindsteps_guardian_consents').insert({student_user_id:studentUserId,guardian_name:guardian.name,guardian_email:guardian.email.toLowerCase(),token_hash:tokenHash,status:'pending',consent_text_version:GUARDIAN_CONSENT_TEXT_VERSION,expires_at:expiresAt});
if(error){console.error('Guardian consent insert error (migração aplicada?):',error.message);return{status:'pending',dispatch:'record_failed'}}
let dispatch='not_configured';
const apiKey=process.env.RESEND_API_KEY,from=process.env.GUARDIAN_CONSENT_FROM,appUrl=process.env.PUBLIC_APP_URL;
if(apiKey&&from&&appUrl){try{const link=`${appUrl.replace(/\/$/,'')}/responsavel/confirmar?token=${rawToken}`;
const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[guardian.email],subject:'MindSteps — confirme o cadastro do seu filho(a)',text:`Olá, ${guardian.name}. ${studentName} criou uma conta no MindSteps. Como é menor de 13 anos, precisamos do seu consentimento (LGPD, art. 14). Confirme em até 7 dias: ${link} — Se não reconhece este cadastro, ignore este e-mail.`})});
dispatch=r.ok?'sent':'send_failed'}catch{dispatch='send_failed'}}
return{status:'pending',dispatch}}
router.post('/guardian-consent/confirm',async(req,res)=>{try{const token=String(req.body?.token||'');if(token.length<32)return res.status(400).json({message:'Token inválido'});
const tokenHash=crypto.createHash('sha256').update(token).digest('hex');
const{data:consent,error}=await supabase.from('mindsteps_guardian_consents').select('*').eq('token_hash',tokenHash).eq('status','pending').maybeSingle();
if(error||!consent)return res.status(400).json({message:'Link inválido ou já utilizado'});
if(Date.parse(consent.expires_at)<Date.now())return res.status(400).json({message:'Link expirado. Peça um novo cadastro ou fale com o suporte.'});
const now=new Date().toISOString();
await supabase.from('mindsteps_guardian_consents').update({status:'confirmed',confirmed_at:now,confirmed_ip:req.ip||null,confirmed_user_agent:String(req.headers['user-agent']||'').slice(0,300)}).eq('id',consent.id).eq('status','pending');
await supabase.from('student_profiles').update({guardian_status:'confirmed'}).eq('user_id',consent.student_user_id);
res.json({status:'confirmed'})}catch(e){console.error('Guardian confirm error:',e);res.status(500).json({message:'Erro ao confirmar'})}})
router.post('/login',async(req,res)=>{try{const body=loginSchema.parse(req.body);const user=await getUserByEmail(body.email);if(!user)return res.status(401).json({message:'Email ou senha incorretos'});const validPassword=await bcrypt.compare(body.password,user.password_hash);if(!validPassword)return res.status(401).json({message:'Email ou senha incorretos'});const profile=await getProfileByUserId(user.id);const token=jwt.sign({userId:user.id,email:user.email},getJwtSecret(),{expiresIn:'7d'});res.json({token,user:{id:user.id,email:user.email},profile})}catch(error){if(error instanceof z.ZodError)return res.status(400).json({message:error.errors[0].message});console.error('Login error:',error);res.status(500).json({message:'Erro ao fazer login'})}})
export async function authMiddleware(req:any,res:any,next:any){const authHeader=req.headers.authorization;if(!authHeader||!authHeader.startsWith('Bearer '))return res.status(401).json({message:'Token não fornecido'});const token=authHeader.split(' ')[1];try{const decoded=jwt.verify(token,getJwtSecret()) as{userId:string;email?:string};req.userId=decoded.userId;if(decoded.email)req.userEmail=decoded.email.toLowerCase();else{const user=await getUserById(decoded.userId);if(!user)return res.status(401).json({message:'Usuário não encontrado'});req.userEmail=user.email.toLowerCase()}next()}catch(error){if(error instanceof Error&&error.message.startsWith('JWT_SECRET')){console.error(error.message);return res.status(500).json({message:'Servidor mal configurado'})}return res.status(401).json({message:'Token inválido'})}}
export default router