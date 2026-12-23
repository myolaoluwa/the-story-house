import {fileTypeFromBuffer} from "file-type"
export const types={
 pdf:"application/pdf",txt:"text/plain",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",epub:"application/epub+zip",
 png:"image/png",jpeg:"image/jpeg",webp:"image/webp"
}
export function limit(ext:string){return (['png','jpeg','webp'].includes(ext)?15:25)*1024*1024}
export async function validFile(ext:string,mime:string,bytes:Uint8Array){
 if(!Object.hasOwn(types,ext)||!bytes.length||bytes.length>limit(ext)||mime!==types[ext as keyof typeof types])return false
 try{
 if(ext==='txt'){
 const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
 return !!text.trim()&&!text.includes('\0')&&!/^\s*(#!|<|MZ|%PDF)/i.test(text)
 }
 return (await fileTypeFromBuffer(bytes))?.mime===mime
 }catch{return false}
}
