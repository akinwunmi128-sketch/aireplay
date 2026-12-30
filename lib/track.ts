const uuid=()=>{
  if(typeof crypto!=="undefined"&&typeof crypto.randomUUID==="function")return crypto.randomUUID();
  const b=new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
  const h=Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
};
const id=()=>{try{let v=localStorage.getItem("rid");if(!v){v=uuid();localStorage.setItem("rid",v)}return v}catch{return uuid()}};
export function track(event:string,extra:{platform?:string;replay_id?:string}={}){
const body=JSON.stringify({event,anonymous_id:id(),event_id:uuid(),...extra});
const send=()=>fetch("/api/analytics",{method:"POST",headers:{"content-type":"application/json"},body,keepalive:true,signal:AbortSignal.timeout(5000)}).then(r=>{if(r.status>=500)throw 0});
send().catch(()=>setTimeout(()=>send().catch(()=>{}),2000))}
