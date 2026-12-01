import 'server-only';
const base=process.env.GOOGLE_APPS_SCRIPT_URL;
export async function upstream(params:Record<string,string>,init?:RequestInit){if(!base)throw new Error('Google Apps Script is not configured. Set GOOGLE_APPS_SCRIPT_URL.');const u=new URL(base);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);const r=await fetch(u,{...init,cache:'no-store',headers:{'Content-Type':'application/json',...(init?.headers||{})},signal:AbortSignal.timeout(20000)});const text=await r.text();let data;try{data=JSON.parse(text)}catch{throw new Error(`Travel service returned an unreadable response (${r.status}).`)}if(!r.ok)throw new Error(data?.message||`Travel service failed (${r.status}).`);return data}
export function ok(d:any){return d?.success===true||d?.status==='success'}
