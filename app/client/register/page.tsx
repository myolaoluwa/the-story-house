import {database} from "@/lib/discovery"
import {redirect} from "next/navigation"
import {z} from "zod"
export const metadata={robots:{index:false}}
export default async function Register({searchParams}:{searchParams:Promise<{mode?:string,result?:string}>}){
 const {mode,result}=await searchParams
 const recovering=mode==='recovery'
 const path='/client/register?mode='+(recovering?'recovery':'signup')
 async function submit(form:FormData){
 'use server'
 const db=database()
 const email=String(form.get('email')).trim()
 if(!db||process.env.CLIENT_AUTH_EMAIL!=='enabled'||!z.email().safeParse(email).success)redirect(path+'&result=error')
 if(recovering){
 if((await db.auth.resetPasswordForEmail(email)).error)redirect(path+'&result=error')
 }else{
 const password=String(form.get('password'))
 if(password.length<12||(await db.auth.signUp({email,password})).error)redirect(path+'&result=error')
 }
 redirect(path+'&result=requested')
 }
 return <div className="wrap page"><h1>{recovering?'Reset password':'Create a client account'}</h1>
 <p>Use the email address on your enquiry. Verify it before signing in. Project access starts when you accept your quote.</p>
 {result==='requested'?<p role="status">Check your email for the next step. If you already have an account, sign in or use password recovery.</p>:database()&&process.env.CLIENT_AUTH_EMAIL==='enabled'?<form className="form" action={submit}>
 {result==='error'&&<p role="alert">Unable to complete this request. Check your details or try later.</p>}
 <label className="field">Email<input name="email" type="email" autoComplete="email" required/></label>
 {!recovering&&<label className="field">Password (12 or more characters)<input name="password" type="password" autoComplete="new-password" required minLength={12}/></label>}
 <button className="action">{recovering?'Request reset':'Register'}</button></form>:<p className="notice">Account email is unavailable in this preview.</p>}
 <p><a href="/login?area=client">Client sign-in</a></p></div>
}
