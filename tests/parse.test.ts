import {describe,it,expect} from "vitest";
import {parse,slides} from "../lib/schema";
const ok={schema_version:"1.0",report_year:2026,ai_platform:"Claude",coverage:{level:"partial"}};
describe("parse",()=>{
it("reads a fenced block and hides empty slides",()=>{const r=parse("```wrapped_data\n"+JSON.stringify({...ok,year_summary:"Built things",learning:[{title:"Zod"}]})+"\n```");expect(r.statistics.total_messages).toBeNull();expect(slides(r)).toHaveLength(3)});
it("rejects bad input",()=>{expect(()=>parse(JSON.stringify(ok))).toThrow("too little");expect(()=>parse("")).toThrow("empty");expect(()=>parse("hello")).toThrow("JSON");expect(()=>parse(JSON.stringify({...ok,schema_version:"2"}))).toThrow("schema_version")})});
it("accepts long reports",()=>{const r=parse(JSON.stringify({...ok,year_summary:"a".repeat(2000),personality:{description:"Builder",traits:Array(14).fill("Curious")}}));const s=slides(r).find(x=>x.intro);expect(s?.intro).toBe("Builder");expect(s?.lines).toHaveLength(8)});
it("keeps only reliable questions and puts them after the intro",()=>{const q={question:"Top topic?",options:["A","B"],answer:"A",explanation:"x",evidence:"y",confidence:"high"};
const s=slides(parse(JSON.stringify({...ok,year_summary:"s",learning:[{title:"Zod"}],questions:[q,{...q,answer:"C"},{...q,confidence:"low"},"junk",...Array(7).fill(q)]})));
expect(s.filter(x=>x.q)).toHaveLength(2);expect(s[1].q).toBeDefined();expect(s[2].q).toBeUndefined();expect(s[3].q).toBeDefined()});
it("adds jokes and ignores bad ones",()=>{const s=slides(parse(JSON.stringify({...ok,year_summary:"s",learning:[{title:"Zod"}],quips:{learning:"Big brain",summary:5}})));
expect(s[1].quip).toBe("🧠 Big brain");expect(s[2].quip).toBeUndefined()});
