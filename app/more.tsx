"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {QRCodeSVG} from "qrcode.react";
import QrScanner from "qr-scanner";
import {vendors,meals,State} from "./store";
type P={s:State;update:(f:(x:State)=>State)=>void};

export function Invoice({s,update,id}:P&{id:string}){const[now,setNow]=useState(Date.now()),[copied,setC]=useState(false);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[]);
 const o=s.orders.find(o=>o.id===id&&!o.seed);if(!o)return <p className="card">Sponsorship not found. <Link className="underline" href="/sponsor">Back to dashboard</Link></p>;
 const exp=o.exp??o.at+9e5,left=Math.max(0,Math.ceil((exp-now)/1000)),text="SIMULATED-INVOICE:"+o.id;
 const set=(n:Partial<typeof o>)=>update(x=>({...x,orders:x.orders.map(y=>y.id===id&&!y.paid?{...y,...n}:y)}));
 return <div className="card max-w-md mx-auto text-center space-y-3" aria-live="polite"><h2>{o.paid?`${o.qty} meal entitlements funded`:!left?"Invoice expired":o.unknown?"Payment not confirmed yet":"Waiting for simulated payment"}</h2>
  <p>{meals.find(m=>m.id===o.meal)!.name} at {vendors.find(v=>v.id===o.vendor)!.name}<br/>{(o.qty*o.sats).toLocaleString()} test sats. Reference {o.id}</p>
  {!o.paid&&!!left&&(o.unknown?<><p>Check again. Do not pay a new invoice.</p><button className="btn" onClick={()=>set({unknown:false})}>Check again</button></>:<><QRCodeSVG className="mx-auto" value={text}/><p>Expires in {Math.floor(left/60)}:{String(left%60).padStart(2,"0")}. Not a payable invoice.</p><button className="underline cursor-pointer" onClick={()=>navigator.clipboard?.writeText(text).then(()=>setC(true))}>{copied?"Copied":"Copy invoice"}</button><button className="btn w-full" onClick={()=>Date.now()<exp&&set({paid:true})}>Simulate payment received</button><div className="flex justify-center gap-4 text-sm underline"><button onClick={()=>set({unknown:true})}>Demo: provider timeout</button><button onClick={()=>set({exp:0})}>Demo: expire</button></div></>)}
  <Link className="btn alt" href={o.paid?"/student":"/sponsor"}>{o.paid?"Continue as student":"Back to dashboard"}</Link></div>}

export function Camera({onCode}:{onCode:(c:string)=>void}){const ref=useRef<HTMLVideoElement>(null),[err,setE]=useState("");
 useEffect(()=>{const q=new QrScanner(ref.current!,r=>onCode(r.data),{returnDetailedScanResult:true});q.start().catch(()=>setE("Camera unavailable. Type the code instead."));return()=>q.destroy()},[]);
 return <div><video ref={ref} className="w-full max-w-sm rounded-xl"/>{err&&<p role="alert">{err}</p>}</div>}

export function Admin({s,update}:P){const flip=(id:string)=>update(x=>({...x,suspended:x.suspended.includes(id)?x.suspended.filter(i=>i!==id):[...x.suspended,id]}));
 return <><h2>Admin (demo)</h2><div className="grid2">{vendors.map(v=><div className="card space-y-2" key={v.id}><h3>{v.name}</h3><p>{s.suspended.includes(v.id)?"Suspended":"Approved"}</p><button className="btn" onClick={()=>flip(v.id)}>{s.suspended.includes(v.id)?"Reinstate":"Suspend"}</button></div>)}<div className="card space-y-2"><h3>Demo student</h3><p>{s.eligible?"Approved":"Pending approval"}</p><button className="btn" onClick={()=>update(x=>({...x,eligible:!x.eligible}))}>{s.eligible?"Revoke approval":"Approve"}</button></div></div>
 <h3>Activity log</h3><ul className="card">{s.log.length?s.log.map((l,i)=><li key={i}>{l}</li>):<li>No activity yet.</li>}</ul></>}

export const Login=()=><div className="card max-w-sm mx-auto space-y-3 text-center"><h2>Choose a demo role</h2><p>This switches screens. It is not real sign-in.</p>{["sponsor","student","vendor","admin"].map(r=><Link className="btn w-full capitalize" key={r} href={"/"+r}>Continue as {r}</Link>)}</div>;

export const Privacy=()=><div className="card space-y-2"><h2>Privacy in this demo</h2><p>Demo data stays in your browser. No real names, documents or payments are collected. Camera video is used only to read a code on your device. Reset demo data to clear it.</p></div>;

export const Faq=()=><><h2>Questions</h2>{[["Do students need Bitcoin?","No. They claim a voucher that is already paid for."],["Does SatsMeal hold money?","No. Sponsors prepay participating vendors."],["Is a meal proven to be eaten?","No. A redemption is the vendor’s confirmation of handover."],["Is iPayBTC a partner?","No. Integration with iPayBTC is a proposal."]].map(([q,a])=><details className="card" key={q}><summary className="font-bold cursor-pointer">{q}</summary><p className="pt-2">{a}</p></details>)}</>;
