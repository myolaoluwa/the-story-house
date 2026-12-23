import {database} from '@/lib/discovery'
import {redirect} from 'next/navigation'
import {z} from 'zod'
export const metadata={robots:{index:false,follow:false},referrer:'no-referrer' as const}
export default async function Verify({searchParams}:{searchParams:Promise<{type?:string,error?:string}>}){
 const p=await searchParams
 const type=p.type==='invite'?'invite':p.type==='recovery'?'recovery':'email'
 async function confirm(data:FormData){
 'use server'
 const db=database(), email=String(data.get('email')).trim(),password=String(data.get('password')||'')
 const fail='/client/verify?type='+type+'&error=1'
 if(!db||!z.email().safeParse(email).success||(type!=='email'&&password.length<12))redirect(fail)
 const {data:verified,error}=await db.auth.verifyOtp({email,token:String(data.get('token')).trim(),type})
 if(error||!verified.session)redirect(fail)
 if(type!=='email'&&(await db.auth.updateUser({password})).error)redirect('/client/register?mode=recovery')
 await db.auth.signOut({scope:'local'})
 redirect('/login?area=client')
 }
 return <div className="wrap page"><h1>Verify your email</h1><form className="form" action={confirm}>
 {p.error&&<p role="alert">Check the code and email, or request a new code.</p>}
 <label className="field">Email<input type="email" name="email" required/></label>
 <label className="field">Single-use code<input name="token" autoComplete="one-time-code" required/></label>
 {type!=='email'&&<label className="field">New password<input name="password" type="password" minLength={12} autoComplete="new-password" required/></label>}
 <button className="action">Verify and continue</button></form></div>
}
