import {z} from "zod";
import {db,limiter} from "@/lib/server";
const body=z.object({event:z.enum(["landing_page_viewed","get_wrapped_clicked","platform_selected","prompt_copied","report_submitted","report_validated","report_validation_failed","wrapped_generated","wrapped_shared","recap_downloaded","returned_from_ai"]),anonymous_id:z.string().uuid(),platform:z.enum(["ChatGPT","Gemini","Claude","Kimi","Other"]).optional(),replay_id:z.string().regex(/^[0-9a-f]{64}$/).optional(),event_id:z.string().uuid()});
export async function POST(req:Request){
const origin=req.headers.get("origin"),host=req.headers.get("host");
if(!origin||!URL.canParse(origin)||new URL(origin).host!==host||/bot|crawl|spider|curl/i.test(req.headers.get("user-agent")??""))return new Response(null,{status:403});
if(!db||!limiter)return new Response(null,{status:503});
try{if(!(await limiter.limit(req.headers.get("x-real-ip")??"unknown")).success)return new Response(null,{status:429,headers:{"Retry-After":"60"}})}catch(e){console.error(e);return new Response(null,{status:503})}
const raw=await req.text();if(raw.length>500)return new Response(null,{status:413});
let p;try{p=body.parse(JSON.parse(raw))}catch{return new Response(null,{status:400})}
const {error}=await db.from("analytics_events").insert({event_name:p.event,anonymous_id:p.anonymous_id,ai_platform:p.platform,replay_id:p.replay_id,event_id:p.event_id});
if(error&&error.code!=="23505"){console.error(error);return new Response(null,{status:500})}
return new Response(null,{status:204})}
