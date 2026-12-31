import {z} from "zod";
const text=z.string().max(5000);
const num=z.number().int().nonnegative().nullable().default(null);
const items=z.array(z.object({title:text,detail:text.nullish(),status:z.enum(["completed","in_progress","planned","unconfirmed"]).nullish()})).max(100).default([]);
export const schema=z.object({schema_version:z.literal("1.0"),report_year:z.literal(2026),ai_platform:text,
coverage:z.object({level:z.enum(["full","partial","limited","unknown"]),description:text.default("")}),
statistics:z.object({total_conversations:num,total_messages:num,most_active_month:text.nullable().default(null)}).prefault({}),
top_interests:items,learning:items,achievements:items,weird_questions:items,challenges:items,discoveries:items,forecast_2027:items,
personality:z.object({description:text.default(""),traits:z.array(text).max(50).default([])}).prefault({}),
year_summary:text.default(""),
quips:z.record(z.string(),z.unknown()).catch({}).default({}),
questions:z.array(z.unknown()).max(20).catch([]).default([])});
const question=z.object({question:text.min(1),options:z.array(text.min(1)).min(2).max(4),answer:text,explanation:text.min(1),evidence:text.min(1),confidence:z.enum(["high","medium","low"])}).refine(q=>q.options.includes(q.answer)&&new Set(q.options).size===q.options.length);
export type Question=z.infer<typeof question>;
export const pickQuestions=(a:unknown[]):Question[]=>a.flatMap(x=>{const r=question.safeParse(x);return r.success&&r.data.confidence!=="low"?[r.data]:[]}).sort((x,y)=>Number(y.confidence==="high")-Number(x.confidence==="high")).slice(0,2);
export type Report=z.infer<typeof schema>;
export type Slide={title:string;lines:string[];intro?:string;q?:Question;quip?:string};
export function parse(input:string):Report{
if(!input.trim())throw new Error("The report is empty.");
if(input.length>200_000)throw new Error("The report is too large (200,000 characters maximum).");
const block=input.match(/```[^\n]*\n([\s\S]*?)```/);
let data:unknown;
try{data=JSON.parse(block?block[1]:input)}catch{throw new Error("No valid JSON found. Ask your AI to resend the report as one wrapped_data JSON block.")}
const r=schema.safeParse(data);
if(!r.success)throw new Error("Fix these fields: "+r.error.issues.slice(0,4).map(i=>`${i.path.join(".")}: ${i.message}`).join("; "));
if(slides(r.data).filter(x=>!x.q).length<3)throw new Error("This report has too little content for a replay.");
return r.data}
export function slides(r:Report):Slide[]{
const list=(a:Report["learning"])=>a.slice(0,4).map(i=>i.title+(i.status?` (${i.status.replace("_"," ")})`:""));
const s=r.statistics;
const all:Slide[]=[
{title:"Your 2026 AI Replay",lines:[r.ai_platform,`Coverage: ${r.coverage.level}. ${r.coverage.description}`]},
{title:"Your year in numbers",lines:[s.total_conversations!==null?`${s.total_conversations} conversations`:"",s.total_messages!==null?`${s.total_messages} messages`:"",s.most_active_month?`Busiest month: ${s.most_active_month}`:""].filter(Boolean).map(x=>x+" (AI estimate)")},
{title:"Top interests",lines:list(r.top_interests)},
{title:"What you learned",lines:list(r.learning)},
{title:"Projects and achievements",lines:list(r.achievements)},
{title:"Your unusual questions",lines:list(r.weird_questions)},
{title:"Your AI personality",intro:r.personality.description,lines:r.personality.traits.slice(0,8)},
{title:"Discoveries",lines:list(r.discoveries)},
{title:"Challenges",lines:list(r.challenges)},
{title:"Your 2027 forecast",lines:list(r.forecast_2027)},
{title:"Your year, summed up",lines:[r.year_summary].filter(Boolean)}
].filter(x=>x.lines.length||x.intro);
const keys:Record<string,string>={"Your year in numbers":"numbers","Top interests":"interests","What you learned":"learning","Projects and achievements":"achievements","Your unusual questions":"questions","Your AI personality":"personality","Discoveries":"discoveries","Challenges":"challenges","Your 2027 forecast":"forecast","Your year, summed up":"summary"};
for(const x of all){const j=r.quips[keys[x.title]];if(typeof j==="string"&&j){const icons:Record<string,string>={numbers:"📈",interests:"👀",learning:"🧠",achievements:"🏆",questions:"🤔",personality:"😎",discoveries:"💡",challenges:"😅",forecast:"🔮",summary:"🎉"};
x.quip=(/\p{Extended_Pictographic}/u.test(j)?"":icons[keys[x.title]]+" ")+j.slice(0,160)}}
const placed=pickQuestions(r.questions).map((q,n)=>{
// spread through the replay, but never after a card that already shows the answer
const spoil=all.findIndex((x,i)=>i>0&&[x.intro??"",x.quip??"",...x.lines].join(" ").toLowerCase().includes(q.answer.toLowerCase()));
const at=Math.max(1,Math.round(all.length*(n+1)/3));
return{at:spoil>0?Math.min(at,spoil):at,slide:{title:`Guess ${n+1}`,lines:[],q} as Slide}}).sort((x,y)=>x.at-y.at);
const out=[...all];placed.forEach((p,n)=>out.splice(p.at+n,0,p.slide));
return out}
