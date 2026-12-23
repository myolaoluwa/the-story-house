import {z} from "zod"
import {database} from "@/lib/discovery"
import {workspace} from "@/lib/operations"
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params
 const deny=()=>new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}})
 if(!z.uuid().safeParse(id).success)return deny()
 const {db}=await workspace('project')
 const admin=database(undefined,true)
 if(!admin)return deny()
 const {data}=await db.rpc('authorize_download',{fid:id})
 if(!data)return deny()
 const {data:file}=await admin.storage.from('story-private').download(data.project+'/'+id)
 if(!file||file.size!==data.bytes||!(await db.rpc('authorize_download',{fid:id})).data)return deny()
 return new Response(file.stream(),{headers:{'Content-Disposition':'attachment; filename="story-'+id+'.'+data.extension+'"','Content-Type':'application/octet-stream','Content-Length':String(file.size),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'}})
}
