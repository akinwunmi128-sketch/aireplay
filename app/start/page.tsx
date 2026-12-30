"use client";
import {useState} from "react";
import {platforms,prompt} from "@/lib/prompt";
import {parse,slides,type Slide} from "@/lib/schema";
import {track} from "@/lib/track";
import Replay from "@/components/Replay";
async function copyText(text:string):Promise<void>{
  if(typeof navigator!=="undefined"&&navigator.clipboard?.writeText)return navigator.clipboard.writeText(text);
  const t=document.createElement("textarea");t.value=text;t.readOnly=true;t.style.position="fixed";t.style.left="-9999px";t.style.opacity="0";
  document.body.appendChild(t);t.focus();t.select();t.setSelectionRange(0,text.length);
  const ok=document.execCommand("copy");document.body.removeChild(t);
  if(!ok)throw new Error("copy failed");
}
export default function Start(){
const [p,setP]=useState<string>("ChatGPT"),[text,setText]=useState(""),[msg,setMsg]=useState(""),[deck,setDeck]=useState<Slide[]|null>(null);
async function generate(){
track("report_submitted",{platform:p});
try{const r=parse(text);
const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(r)));
const replay_id=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
track("report_validated");track("wrapped_generated",{platform:p,replay_id});setDeck(slides(r))}
catch(e){track("report_validation_failed");setMsg((e as Error).message)}}
if(deck)return <Replay deck={deck} back={()=>setDeck(null)}/>;
return <div className="panel mx-auto max-w-xl space-y-5">
<ol className="grid grid-cols-4 text-center text-xs font-bold">{["Choose AI","Get Prompt","Submit Report","View Replay"].map((x,i)=><li key={x}><span className={`mx-auto mb-1 grid size-8 place-items-center rounded-full text-white ${i<2?"bg-(--blue)":"bg-[#918cb5]"}`}>{i+1}</span>{x}</li>)}</ol>
<h1 className="text-3xl">1. Choose your AI</h1><p>Select the assistant you used most this year.</p>
<div className="grid grid-cols-4 gap-2">{platforms.map((x,i)=><button key={x} aria-pressed={p===x} onClick={()=>{setP(x);track("platform_selected",{platform:x})}} className={`rounded-2xl border-2 bg-white py-4 text-sm font-bold ${p===x?"border-(--blue)":"border-(--line)"}`}><span aria-hidden className="mx-auto mb-2 grid size-10 place-items-center rounded-full text-lg text-white" style={{background:["#0f9d7a","#2f6bff","#e0662f","#77729e"][i]}}>{i<3?x[0]:"…"}</span>{x}</button>)}</div>
<h2 className="text-2xl font-black">2. Send it this prompt</h2>
<textarea readOnly aria-label="Analysis prompt" className="h-32 w-full rounded border p-2 text-sm" value={prompt(p)}/>
<button className="btn" onClick={()=>copyText(prompt(p)).then(()=>{setMsg("Prompt copied.");track("prompt_copied",{platform:p})},()=>setMsg("Copy failed. Select the text and copy it."))}>Copy prompt</button> <a className="underline" download="ai-replay-prompt.txt" href={"data:text/plain;charset=utf-8,"+encodeURIComponent(prompt(p))}>Download prompt</a>
<h2 className="text-2xl font-black">3. Drop its reply here 👇</h2>
<input type="file" accept=".md,.json,.txt" aria-label="Upload report" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;if(!/\.(md|json|txt)$/i.test(f.name))return setMsg("Upload an .md, .json or .txt file.");if(f.size>200_000)return setMsg("That file is over 200 KB.");setText(await f.text())}}/>
<textarea aria-label="Paste report" placeholder="Or paste the report here" className="h-40 w-full rounded border p-2" value={text} onChange={e=>setText(e.target.value)}/>
<p role="status">{msg}</p>
<button className="btn" onClick={generate}>Generate my replay</button></div>}
