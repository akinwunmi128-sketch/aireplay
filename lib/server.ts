import {createClient} from "@supabase/supabase-js";
import {Redis} from "@upstash/redis";
import {Ratelimit} from "@upstash/ratelimit";
const e=process.env;
export const db=e.SUPABASE_URL&&e.SUPABASE_SERVICE_ROLE_KEY?createClient(e.SUPABASE_URL,e.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}}):null;
export const redis=e.UPSTASH_REDIS_REST_URL&&e.UPSTASH_REDIS_REST_TOKEN?Redis.fromEnv():null;
export const limiter=redis?new Ratelimit({redis,limiter:Ratelimit.slidingWindow(200,"1 m")}):null;
