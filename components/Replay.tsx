"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {motion,MotionConfig} from "framer-motion";
import {toPng} from "html-to-image";
import {track} from "@/lib/track";
import type {Slide} from "@/lib/schema";
const colors=["linear-gradient(150deg,#0b0442 45%,#4b16c9)","linear-gradient(160deg,#fff3dc 60%,#ffb36b,#a64dff)","linear-gradient(150deg,#140763 55%,#7a22d6)","linear-gradient(170deg,#cfe4ff,#ffe6b8 70%,#5b2be0)"];
export default function Replay({deck,back}:{deck:Slide[];back:()=>void}){
const [i,setI]=useState(0),[msg,setMsg]=useState(""),card=useRef<HTMLDivElement>(null),s=deck[i];
const go=useCallback((d:number)=>setI(v=>Math.max(0,Math.min(deck.length-1,v+d))),[deck.length]);
useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1)};addEventListener("keydown",k);return()=>removeEventListener("keydown",k)},[go]);
async function save(share:boolean){
try{const url=await toPng(card.current!,{pixelRatio:2});
const file=new File([await(await fetch(url)).blob()],"ai-replay.png",{type:"image/png"});
if(share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});track("wrapped_shared")}
else{const a=document.createElement("a");a.href=url;a.download=file.name;a.click();track("recap_downloaded")}}
catch(e){if((e as Error).name!=="AbortError")setMsg("Could not create the image. Take a screenshot instead.")}}
return <MotionConfig reducedMotion="user"><div className="mx-auto max-w-md space-y-4">
<div ref={card} onClick={()=>go(1)} style={{background:colors[i%4],color:i%2?"#12085c":"#fff"}} className="relative flex min-h-[68dvh] flex-col overflow-hidden rounded-3xl border border-white/30 p-6 break-words">
<div className="mb-8 flex justify-between text-sm font-bold"><span>✦ AI Replay</span><span>{i+1} / {deck.length}</span></div>
<motion.div key={i} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
<h2 className="mb-6 text-4xl">{s.title}</h2>
{i===0&&<p className="script mb-4 inline-block text-5xl font-bold">is ready!</p>}
<ul className="space-y-4">{s.lines.map((l,n)=>{const m=l.match(/^(\d+) (.*)$/);return <li key={n} className="text-lg font-semibold">{m?<><b className="block text-7xl leading-none">{m[1]}</b>{m[2]}</>:i>1&&s.lines.length>1?<span className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#7b3cff] text-white">{n+1}</span>{l}</span>:l}</li>})}</ul></motion.div>
{i%2===1&&<div aria-hidden className="mt-auto flex h-32 items-end justify-end gap-3 pt-4">{[35,55,75,100].map(h=><span key={h} style={{height:`${h}%`}} className="w-8 rounded-t-lg bg-gradient-to-t from-[#3b12d6] to-[#c05cff]"/>)}</div>}
{i%2===0&&<div aria-hidden className="absolute -right-16 -bottom-16 size-56 rounded-full bg-gradient-to-br from-[#ffb52e] via-[#c04cff] to-[#2b2bff]"/>}</div>
<div className="flex items-center justify-between"><button aria-label="Previous slide" className="btn" disabled={!i} onClick={()=>go(-1)}>←</button><span aria-hidden className="flex gap-2">{deck.map((_,n)=><span key={n} className={`size-2 rounded-full ${n===i?"bg-white":"bg-white/35"}`}/>)}</span><button aria-label="Next slide" className="btn" disabled={i===deck.length-1} onClick={()=>go(1)}>→</button></div>
<div className="flex flex-wrap justify-center gap-3"><button className="btn gold" onClick={()=>save(false)}>Download card</button><button className="btn" onClick={()=>save(true)}>Share</button><button className="underline" onClick={back}>Edit report</button></div>
<p role="status">{msg}</p></div></MotionConfig>}
