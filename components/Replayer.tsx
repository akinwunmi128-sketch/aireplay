"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {motion,MotionConfig} from "framer-motion";
import {toJpeg,toPng} from "html-to-image";
import {track} from "@/lib/track";
import type {Slide} from "@/lib/schema";
const colors=["linear-gradient(150deg,#0b0442 45%,#4b16c9)","linear-gradient(160deg,#fff3dc 60%,#ffb36b,#a64dff)","linear-gradient(150deg,#140763 55%,#7a22d6)","linear-gradient(170deg,#cfe4ff,#ffe6b8 70%,#5b2be0)"];
function Card({s,i,total,still}:{s:Slide;i:number;total:number;still?:boolean}){
return <div style={{background:colors[i%4],color:i%2?"#12085c":"#fff"}} className="relative isolate flex min-h-[68dvh] flex-col overflow-hidden rounded-3xl border border-white/30 p-6 break-words">
<div className="mb-8 flex justify-between text-sm font-bold"><span>✦ AI Replay</span><span>{i+1} / {total}</span></div>
<motion.div key={i} initial={still?false:{opacity:0,y:20}} animate={{opacity:1,y:0}}>
<h2 className="mb-6 text-4xl">{s.title}</h2>
{i===0&&<p className="script mb-4 inline-block text-5xl font-bold">is ready!</p>}
{s.intro&&<p className="mb-5 text-lg font-semibold">{s.intro}</p>}<ul className="space-y-4">{s.lines.map((l,n)=>{const m=l.match(/^(\d+) (.*)$/);return <li key={n} className="text-lg font-semibold">{m?<><b className="block text-7xl leading-none">{m[1]}</b>{m[2]}</>:i>1&&s.lines.length>1?<span className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#7b3cff] text-white">{n+1}</span>{l}</span>:l}</li>})}</ul></motion.div>
{i%2===1&&<div aria-hidden className="mt-auto flex h-32 items-end justify-end gap-3 pt-4">{[35,55,75,100].map(h=><span key={h} style={{height:`${h}%`}} className="w-8 rounded-t-lg bg-gradient-to-t from-[#3b12d6] to-[#c05cff]"/>)}</div>}
{i%2===0&&<div aria-hidden className="absolute -z-10 opacity-60 -right-16 -bottom-16 size-56 rounded-full bg-gradient-to-br from-[#ffb52e] via-[#c04cff] to-[#2b2bff]"/>}</div>}
export default function Replay({deck,back}:{deck:Slide[];back:()=>void}){
const [i,setI]=useState(0),[msg,setMsg]=useState(""),card=useRef<HTMLDivElement>(null),s=deck[i];
const go=useCallback((d:number)=>setI(v=>Math.max(0,Math.min(deck.length-1,v+d))),[deck.length]);
useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1)};addEventListener("keydown",k);return()=>removeEventListener("keydown",k)},[go]);
const all=useRef<HTMLDivElement>(null);
const [busy,setBusy]=useState<""|"pdf"|"share">(""),[files,setFiles]=useState<File[]>([]);
useEffect(()=>{if(!busy)return;let off=false;(async()=>{
try{await document.fonts.ready;const urls:string[]=[];
for(const n of Array.from(all.current!.children) as HTMLElement[])urls.push(await toJpeg(n,{pixelRatio:2,quality:.92,backgroundColor:"#0b0442"}));
if(off)return;
const images=await Promise.all(urls.map(async(u,n)=>new File([await(await fetch(u)).blob()],`ai-replay-${n+1}.jpg`,{type:"image/jpeg"})));
if(busy==="share"&&images.length<=10&&navigator.canShare?.({files:images})){setFiles(images);return}
const {jsPDF}=await import("jspdf");let pdf:InstanceType<typeof jsPDF>|undefined;
for(const u of urls){const img=new Image();img.src=u;await img.decode();const size=[img.width,img.height];const o=img.width>img.height?"l":"p";
if(pdf)pdf.addPage(size,o);else pdf=new jsPDF({unit:"px",format:size,orientation:o,hotfixes:["px_scaling"]});
pdf.addImage(u,"JPEG",0,0,img.width,img.height)}
const file=new File([pdf!.output("blob")],"ai-replay.pdf",{type:"application/pdf"});
if(busy==="share"&&navigator.canShare?.({files:[file]}))setFiles([file]);
else{pdf!.save(file.name);track("recap_downloaded");if(busy==="share")setMsg("Your browser can’t share files. Send the downloaded PDF instead.")}
}catch{setMsg("Could not prepare your cards. Try again.")}finally{if(!off)setBusy("")}})();return()=>{off=true}},[busy]);
async function send(){try{await navigator.share({files,title:"My AI Replay"});track("wrapped_shared")}catch(e){if((e as Error).name!=="AbortError")setMsg("Sharing failed. Use Download all instead.")}}
async function save(){
try{const a=document.createElement("a");a.href=await toPng(card.current!,{pixelRatio:2});a.download=`ai-replay-${i+1}.png`;a.click();track("recap_downloaded")}
catch{setMsg("Could not create the image. Take a screenshot instead.")}}
return <MotionConfig reducedMotion="user"><div className="mx-auto max-w-md space-y-4">
<div ref={card} onClick={()=>go(1)}><Card s={deck[i]} i={i} total={deck.length}/></div>
<div className="flex items-center justify-between"><button aria-label="Previous slide" className="btn" disabled={!i} onClick={()=>go(-1)}>←</button><span aria-hidden className="flex gap-2">{deck.map((_,n)=><span key={n} className={`size-2 rounded-full ${n===i?"bg-white":"bg-white/35"}`}/>)}</span><button aria-label="Next slide" className="btn" disabled={i===deck.length-1} onClick={()=>go(1)}>→</button></div>
<div className="flex flex-wrap justify-center gap-3">
{files.length?<button className="btn gold" onClick={send}>Send {files[0].type==="application/pdf"?"replay PDF":`${files.length} cards`}</button>:<button className="btn gold" disabled={!!busy} onClick={()=>setBusy("share")}>{busy==="share"?"Preparing…":"Share replay"}</button>}
<button className="btn" disabled={!!busy} onClick={()=>setBusy("pdf")}>{busy==="pdf"?"Preparing…":"Download all"}</button>
<button className="underline" onClick={save}>Download this card</button><button className="underline" onClick={back}>Edit report</button></div>
<p className="text-center text-xs">Check your cards for private details before sharing.</p>
{busy&&<div aria-hidden className="fixed top-0 -left-[9999px]" ref={all}>{deck.map((x,n)=><div key={n} className="w-[360px]"><Card s={x} i={n} total={deck.length} still/></div>)}</div>}
<p role="status">{msg}</p></div></MotionConfig>}
