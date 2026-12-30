import {db,redis} from "@/lib/server";
export const dynamic="force-dynamic";
export async function GET(){
try{
let data=await redis?.get<object>("stats").catch(()=>null);
if(!data){if(!db)throw new Error("no database");const r=await db.rpc("public_stats");if(r.error)throw r.error;data=r.data as object;await redis?.set("stats",data,{ex:60}).catch(()=>null)}
return Response.json(data,{headers:{"Cache-Control":"public, s-maxage=60, stale-while-revalidate=300"}})
}catch(e){console.error(e);return Response.json({},{status:503})}}
