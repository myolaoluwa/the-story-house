import {Overview} from "@/app/client/overview"
import "@/app/team/desk.css"
import "@/app/client/delivery.css"
export const metadata={robots:{index:false,follow:false}}
export default async function Dashboard({searchParams}:{searchParams:Promise<{result?:string}>}){return <Overview client result={(await searchParams).result}/>}
