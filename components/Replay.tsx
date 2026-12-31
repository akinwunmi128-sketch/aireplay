"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {animate,motion,MotionConfig,useReducedMotion} from "framer-motion";
import {toJpeg,toPng} from "html-to-image";
import Logo from "@/components/Logo";
import {track} from "@/lib/track";
import type {Question,Slide} from "@/lib/schema";
const colors=["linear-gradient(150deg,#0b0442 45%,#4b16c9)","linear-gradient(160deg,#fff3dc 60%,#ffb36b,#a64dff)","linear-gradient(150deg,#140763 55%,#7a22d6)","linear-gradient(170deg,#cfe4ff,#ffe6b8 70%,#5b2be0)"];
function Count({to,still}:{to:number;still?:boolean}){
const calm=useReducedMotion(),[v,setV]=useState(still?to:0);
useEffect(()=>{if(still)return;const a=animate(0,to,{duration:calm?0:1.4,onUpdate:x=>setV(Math.round(x))});return()=>a.stop()},[to,still,calm]);
return <>{v.toLocaleString()}</>}
function Quiz({q,pick,onPick,score}:{q:Question;pick?:string;onPick:(a:string)=>void;score:string}){
const [sel,setSel]=useState(""),right=pick===q.answer;
return <div className="relative isolate flex min-h-[68dvh] flex-col gap-4 overflow-hidden rounded-[2rem_5rem_2rem_2rem] bg-[#1b0a6b] p-6">
<div aria-hidden className="float absolute -z-10 -top-16 -right-10 size-56 rotate-12 rounded-[40%] bg-[#c04cff]/40"/>
<p className="script self-start text-3xl font-bold">Take a guess</p><h2 className="text-3xl">{q.question}</h2>
{q.options.map((o,n)=>{const win=pick&&o===q.answer,lose=pick===o&&!right;return <motion.button key={o} aria-pressed={(pick??sel)===o} disabled={!!pick} onClick={()=>setSel(o)} initial={{opacity:0,x:n%2?40:-40}} animate={{opacity:pick&&!win&&!lose?.4:1,x:lose?[0,-10,10,-6,0]:0,scale:win?1.05:1}} className={`rounded-2xl border-2 p-4 text-left font-bold ${win?"border-[#7dffb2] bg-[#7dffb2] text-[#12085c]":lose?"border-[#ff7aa8] bg-[#ff7aa8]/30":sel===o?"border-[#ffc53d] bg-white/15":"border-white/25"}`}>{o}{win?" ✓":lose?" ✗":""}</motion.button>})}
{pick?<motion.div role="status" initial={{opacity:0,scale:.6}} animate={{opacity:1,scale:1}} transition={{type:"spring",delay:.3}}><p className="text-3xl font-extrabold">{right?"Nailed it! 🎉":"Plot twist!"}</p><p className="mt-2">{q.explanation}</p><p className="mt-2 text-sm opacity-80">Why: {q.evidence} ({q.confidence} confidence)</p><p className="mt-2 font-bold">{score}</p></motion.div>
:<button className="btn gold mt-auto" disabled={!sel} onClick={()=>onPick(sel)}>Lock in my guess</button>}</div>}
const invite=()=>`I got my AI Replay for 2026 ✨ Get yours: ${location.origin}`;
function Card({s,i,total,still}:{s:Slide;i:number;total:number;still?:boolean}){
return <div style={{background:colors[i%4],color:i%2?"#12085c":"#fff"}} className="relative isolate flex min-h-[68dvh] flex-col overflow-hidden rounded-3xl border border-white/30 p-6 break-words">
<div className="mb-8 flex justify-between text-sm font-bold"><span className="flex items-center gap-2"><Logo className="size-6"/>AI Replay by Eradela</span><span>{i+1} / {total}</span></div>
<motion.div key={i} initial={still?false:{opacity:0,y:20}} animate={{opacity:1,y:0}}>
<h2 className="mb-6 text-4xl">{s.title.split(" ").map((w,n)=><motion.span key={n} className="mr-[.25em] inline-block" initial={still?false:{opacity:0,y:30,rotate:6}} animate={{opacity:1,y:0,rotate:0}} transition={{delay:n*.08}}>{w}</motion.span>)}</h2>
{i===0&&<p className="script mb-4 inline-block text-5xl font-bold">is ready!</p>}
{s.intro&&<p className="mb-5 text-lg font-semibold">{s.intro}</p>}<ul className={s.title==="Your AI personality"?"flex flex-wrap gap-3":"space-y-4"}>{s.lines.map((l,n)=>{const m=l.match(/^(\d+) (.*)$/);
const look=s.title==="Your AI personality"?"rounded-full border-2 border-current px-4 py-2":s.title==="Your year, summed up"?"border-l-4 border-[#ffc53d] pl-4 text-2xl":"";
return <motion.li key={n} initial={still?false:{opacity:0,x:-40}} animate={{opacity:1,x:0}} transition={{delay:.3+n*.15}} className={`text-lg font-semibold ${look}`}>{m?<><b className="block text-7xl leading-none"><Count to={Number(m[1])} still={still}/></b>{m[2]}</>:!look&&i&&s.lines.length>1?<span className="flex items-center gap-3 rounded-2xl bg-white/15 p-2"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#7b3cff] text-white">{n+1}</span>{l}</span>:l}</motion.li>})}</ul>{s.quip&&<motion.p initial={still?false:{opacity:0,scale:.7,rotate:-6}} animate={{opacity:1,scale:1,rotate:-2}} transition={{type:"spring",delay:1}} className="mt-6 self-start rounded-2xl bg-[#ffc53d] p-4 text-lg font-extrabold text-[#12085c]">{s.quip}</motion.p>}<p className="mt-auto pt-6 text-sm font-extrabold">Make yours → {location.host}</p></motion.div>
{i%2===1&&<div aria-hidden className="mt-auto flex h-32 items-end justify-end gap-3 pt-4">{[35,55,75,100].map(h=><motion.span key={h} initial={still?false:{height:0}} animate={{height:`${h}%`}} transition={{delay:h/200}} className="w-8 rounded-t-lg bg-gradient-to-t from-[#3b12d6] to-[#c05cff]"/>)}</div>}
{i%2===0&&<div aria-hidden className="float absolute -z-10 opacity-60 -right-16 -bottom-16 size-56 rounded-full bg-gradient-to-br from-[#ffb52e] via-[#c04cff] to-[#2b2bff]"/>}</div>}
export default function Replay({deck,back}:{deck:Slide[];back:()=>void}){
const [i,setI]=useState(0),[msg,setMsg]=useState(""),card=useRef<HTMLDivElement>(null),s=deck[i];
const [picks,setPicks]=useState<Record<number,string>>({}),touch=useRef(0);
const locked=!!s.q&&!picks[i],cards=deck.filter(x=>!x.q);
const done=Object.keys(picks).map(Number),score=`Score: ${done.filter(n=>deck[n].q!.answer===picks[n]).length} of ${done.length}`;
const go=useCallback((d:number)=>{if(d>0&&locked)return;setI(v=>Math.max(0,Math.min(deck.length-1,v+d)))},[deck.length,locked]);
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
async function send(){try{await navigator.share({files,title:"My AI Replay",text:invite()});track("wrapped_shared")}catch(e){if((e as Error).name!=="AbortError")setMsg("Sharing failed. Use Download all instead.")}}
async function save(){
try{const a=document.createElement("a");a.href=await toPng(card.current!,{pixelRatio:2});a.download=`ai-replay-${i+1}.png`;a.click();track("recap_downloaded")}
catch{setMsg("Could not create the image. Take a screenshot instead.")}}
return <MotionConfig reducedMotion="user"><div className="mx-auto max-w-md space-y-4">
<motion.div key={i} initial={{opacity:0,x:60,rotate:2}} animate={{opacity:1,x:0,rotate:0}} onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-touch.current;if(Math.abs(d)>60)go(d<0?1:-1)}}>
{s.q?<Quiz q={s.q} pick={picks[i]} score={score} onPick={a=>setPicks(p=>({...p,[i]:a}))}/>:<div ref={card} onClick={()=>go(1)}><Card s={s} i={i} total={deck.length}/></div>}</motion.div>
<div className="flex items-center justify-between"><button aria-label="Previous slide" className="btn" disabled={!i} onClick={()=>go(-1)}>←</button><span aria-hidden className="flex gap-2">{deck.map((_,n)=><span key={n} className={`size-2 rounded-full ${n===i?"bg-white":"bg-white/35"}`}/>)}</span><button aria-label="Next slide" className="btn" disabled={locked||i===deck.length-1} onClick={()=>go(1)}>→</button></div>
<div className="flex flex-wrap justify-center gap-3">
{files.length?<button className="btn gold" onClick={send}>Send {files[0].type==="application/pdf"?"replay PDF":`${files.length} cards`}</button>:<button className="btn gold" disabled={!!busy} onClick={()=>setBusy("share")}>{busy==="share"?"Preparing…":"Share replay"}</button>}
<button className="btn" disabled={!!busy} onClick={()=>setBusy("pdf")}>{busy==="pdf"?"Preparing…":"Download all"}</button>
{!s.q&&<button className="underline" onClick={save}>Download this card</button>}<button className="underline" onClick={back}>Edit report</button></div>
<div className="flex flex-wrap justify-center gap-3">
<a className="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/" onClick={e=>{e.currentTarget.href=`https://wa.me/?text=${encodeURIComponent(invite())}`}}>Invite on WhatsApp</a>
<button className="btn" onClick={()=>navigator.clipboard.writeText(invite()).then(()=>setMsg("Invite copied. Paste it in an Instagram DM."),()=>setMsg(invite()))}>Copy invite for Instagram</button></div>
<p className="text-center text-xs">Check your cards for private details before sharing.</p>
{busy&&<div aria-hidden className="fixed top-0 -left-[9999px]" ref={all}>{cards.map((x,n)=><div key={n} className="w-[360px]"><Card s={x} i={n} total={cards.length} still/></div>)}</div>}
<p role="status">{msg}</p></div></MotionConfig>}
