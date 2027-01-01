"use client";
import {useEffect,useState} from "react";
import Logo from "@/components/Logo";
import Link from "next/link";
import {track} from "@/lib/track";
const stats=[["wrapped_generated","AI recaps created"],["prompts_copied","Prompt copies"],["reports_submitted","Reports submitted"],["wrapped_shared","Shares"]];
const steps=["Choose your AI","Copy the prompt","Paste its report","Watch your replay"];
const faq=[["Can you see my chats?","No. Your report is read in your browser."],["Are the numbers exact?","No. They are your AI’s estimates."]];
const blades=["#2b2bff","#35b6ff","#9a5cff","#ff5fb0","#ffb52e"];
export default function Home(){
const [d,setD]=useState<Record<string,number>>({});
useEffect(()=>{track("landing_page_viewed");fetch("/api/public-stats",{signal:AbortSignal.timeout(5000)}).then(r=>r.json()).then(setD).catch(()=>{})},[]);
const go=()=>track("get_wrapped_clicked");
return <div className="space-y-14">
<nav className="flex items-center justify-between gap-4 text-sm font-semibold"><span className="flex items-center gap-2"><Logo className="size-10"/><span className="text-2xl font-extrabold leading-none">AI Replay<small className="block text-xs font-semibold opacity-75">by Eradela</small></span></span>
<span className="hidden gap-8 md:flex"><a href="#how">How It Works</a><Link href="/privacy">Privacy</Link><a href="#faq">FAQ</a></span></nav>
<section className="relative isolate overflow-hidden pb-4">
<div aria-hidden className="absolute inset-0 -z-10 opacity-40 md:opacity-100">{blades.map((c,i)=><div key={c} className="blade" style={{background:`linear-gradient(160deg,${c},${c}22)`,transform:`rotate(${i*14-8}deg)`}}/>)}</div>
<div className="max-w-xl space-y-6"><h1 className="text-6xl md:text-7xl">Your AI year<br/>has a <span className="script">story.</span></h1>
<p className="max-w-md text-lg">Discover how you used AI, what you learned, and what made your year unique.</p>
<Link className="btn gold" href="/start" onClick={go}>Get My AI Wrapped →</Link>
<dl className="grid grid-cols-2 gap-y-4 rounded-2xl border border-white/25 bg-[#1b0d6e]/80 py-4 text-center sm:grid-cols-4">{stats.map(([k,l])=><div key={k} className="flex flex-col px-2"><dt className="order-2 text-xs">{l}</dt><dd className="text-2xl font-extrabold">{d[k]!==undefined?d[k].toLocaleString():"—"}</dd></div>)}</dl>
<p className="text-xs">🛡️ No AI account access. No raw reports stored.</p>
<Link href="/privacy" className="inline-block py-2 text-sm font-bold underline">Learn more about your privacy →</Link></div></section>
<section id="how" className="panel"><h2 className="mb-5 text-3xl">How it works</h2><ol className="grid gap-4 md:grid-cols-4">{steps.map((s,i)=><li key={s} className="flex items-center gap-3 font-bold"><span className="grid size-9 place-items-center rounded-full bg-(--blue) text-white">{i+1}</span>{s}</li>)}</ol></section>
<section id="faq">{faq.map(([q,a])=><details key={q} className="border-b border-white/25 py-4"><summary className="font-bold">{q}</summary><p className="pt-2">{a}</p></details>)}</section>
<footer className="text-center"><a href="https://aledare-eradela-portfolio.vercel.app" target="_blank" rel="noopener noreferrer" className="btn gold">Made by Eradela ↗</a></footer></div>}
