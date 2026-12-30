// k6 run -e URL=https://preview.example -e VUS=100 [-e BURST=1] load/k6.js
// Use a preview with its own database: this writes test events.
import http from "k6/http";import {check,sleep} from "k6";import {Counter} from "k6/metrics";
const limited=new Counter("http_429"),vus=Number(__ENV.VUS||100),url=__ENV.URL;
http.setResponseCallback(http.expectedStatuses({min:200,max:399},429));
export const options={summaryTrendStats:["avg","p(95)","p(99)","max"],
stages:[{duration:__ENV.BURST?"10s":"1m",target:vus},{duration:"3m",target:vus},{duration:"20s",target:0}],
thresholds:{http_req_failed:["rate<0.01"],http_req_duration:["p(95)<800","p(99)<2000"]}};
const uuid=()=>"xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g,()=>Math.floor(Math.random()*16).toString(16));
export default function(){
for(const p of["/","/start","/api/public-stats"])check(http.get(url+p),{"page ok":r=>r.status===200||r.status===429});
for(const event of["report_submitted","report_validated"]){
const r=http.post(url+"/api/analytics",JSON.stringify({event,anonymous_id:uuid(),event_id:uuid()}),{headers:{origin:url,"content-type":"application/json"}});
if(r.status===429)limited.add(1);check(r,{"event ok":x=>x.status===204||x.status===429})}
sleep(5)}
