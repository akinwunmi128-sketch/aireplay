import {describe,it,expect} from "vitest";
import {parse,slides} from "../lib/schema";
const ok={schema_version:"1.0",report_year:2026,ai_platform:"Claude",coverage:{level:"partial"}};
describe("parse",()=>{
it("reads a fenced block and hides empty slides",()=>{const r=parse("```wrapped_data\n"+JSON.stringify({...ok,year_summary:"Built things",learning:[{title:"Zod"}]})+"\n```");expect(r.statistics.total_messages).toBeNull();expect(slides(r)).toHaveLength(3)});
it("rejects bad input",()=>{expect(()=>parse(JSON.stringify(ok))).toThrow("too little");expect(()=>parse("")).toThrow("empty");expect(()=>parse("hello")).toThrow("JSON");expect(()=>parse(JSON.stringify({...ok,schema_version:"2"}))).toThrow("schema_version")})});
it("accepts long reports",()=>{const r=parse(JSON.stringify({...ok,year_summary:"a".repeat(2000),personality:{description:"Builder",traits:Array(14).fill("Curious")}}));const s=slides(r).find(x=>x.intro);expect(s?.intro).toBe("Builder");expect(s?.lines).toHaveLength(8)});
