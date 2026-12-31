"use client";
import {useEffect,useState} from "react";
const lines=["Wrapping your 2026…","Gathering your AI memories…","Connecting the dots…","Discovering your biggest interests…","Your story is coming together…"];
export default function Preparing(){
const [n,setN]=useState(0);
useEffect(()=>{const t=setInterval(()=>setN(v=>(v+1)%lines.length),700);return()=>clearInterval(t)},[]);
return <div className="relative isolate mx-auto flex min-h-[75dvh] max-w-md flex-col items-center justify-center gap-10">
<div aria-hidden className="float absolute -z-10 size-72 rounded-[40%] bg-gradient-to-br from-[#ffb52e] via-[#c04cff] to-[#2b2bff] opacity-40"/>
<div aria-hidden className="relative h-64 w-48">{[-10,8,0].map((r,i)=><div key={r} style={{rotate:`${r}deg`,animationDelay:`${i*.25}s`}} className="bob absolute inset-0 space-y-3 rounded-3xl border border-white/30 bg-[#2b127f] p-5">{[70,100,85,50].map(w=><div key={w} style={{width:`${w}%`}} className="h-4 animate-pulse rounded-full bg-white/30 motion-reduce:animate-none"/>)}</div>)}</div>
<p role="status" key={n} className="bob text-center text-2xl font-extrabold">{lines[n]}</p></div>}
