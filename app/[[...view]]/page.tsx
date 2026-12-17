"use client";
import Link from "next/link";
import {Invoice,Camera,Admin,Login,Privacy,Faq} from "../more";
import {usePathname,useRouter} from "next/navigation";
import {useState} from "react";
import {QRCodeSVG} from "qrcode.react";
import {UtensilsCrossed,Zap,ShieldCheck} from "lucide-react";
import {useStore,vendors,meals,stats,status,active,code,State,Order} from "../store";
type P={s:State;update:(f:(x:State)=>State)=>void};
const V=(id:string)=>vendors.find(v=>v.id===id)!, M=(id:string)=>meals.find(m=>m.id===id)!;
const Stats=({d}:{d:object})=><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{Object.entries(d).map(([k,v])=><div className="card" key={k}><b className="text-3xl">{v}</b><p>{k}</p></div>)}</div>;
const Empty=({t}:{t:string})=><p className="card text-center opacity-70">{t}</p>;

export default function App(){const path=usePathname(),{s,update,reset}=useStore(),[menu,setMenu]=useState(false);
 return <><header className="wrap flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
  <Link href="/" className="flex gap-2 font-extrabold text-xl mr-auto text-[#174D36]"><UtensilsCrossed/>SatsMeal</Link>
  <button className="sm:hidden font-bold min-h-11" aria-expanded={menu} onClick={()=>setMenu(!menu)}>Menu</button>
  <nav className={(menu?"flex":"hidden")+" w-full flex-col sm:flex sm:w-auto sm:flex-row gap-5"} onClick={()=>setMenu(false)}>{["sponsor","student","vendor","impact","login"].map(r=><Link key={r} href={"/"+r} aria-current={path==="/"+r?"page":undefined} className="capitalize py-2 font-semibold aria-[current]:underline decoration-[#F7931A] decoration-4 underline-offset-8">{r==="login"?"Sign in":r}</Link>)}</nav>
 </header>
 <p className="bg-[#17231C] text-white text-center text-sm p-2">Demonstration only. Payments are simulated test transactions and no real meals are delivered.</p>
 <main className="wrap py-8 space-y-6">{!s?<p role="status">Loading demo…</p>:path.startsWith("/sponsor/")?<Invoice s={s} update={update} id={path.split("/")[2]}/>:path==="/admin"?<Admin s={s} update={update}/>:path==="/login"?<Login/>:path==="/privacy"?<Privacy/>:path==="/sponsor"?<Sponsor s={s} update={update}/>:path==="/student"?<Student s={s} update={update}/>:path==="/vendor"?<Vendor s={s} update={update}/>:path==="/impact"?<Impact s={s}/>:path==="/"?<Home s={s}/>:<Empty t="Page not found. Use the links above."/>}</main>
 <footer className="wrap py-8 text-sm flex flex-wrap justify-between gap-3 border-t border-[#DCE5DB]"><span>Small sats. Real meals. Better futures. This is the goal, shown here with demo data.</span><Link className="underline" href="/privacy">Privacy</Link><button className="underline cursor-pointer" onClick={reset}>Reset demo data</button></footer></>}

function Home({s}:{s:State}){return <>
 <section className="grid md:grid-cols-2 gap-10 items-center py-6"><div className="space-y-6"><h1>A small payment. A full plate. A brighter future.</h1><p className="text-lg max-w-md">Sponsor a meal for a university student using Bitcoin. Track your impact without exposing their identity.</p><div className="flex flex-wrap gap-3"><Link className="btn alt" href="/sponsor">Sponsor a meal</Link><Link className="btn" href="/student">Find a meal</Link></div></div><div className="plate" role="img" aria-label="Illustration of a plate of rice, chicken and greens"/></section>
 <h2 id="how">How it works</h2><ol className="grid md:grid-cols-3 gap-4 list-decimal list-inside">{[["Sponsor funds meals","Pay a participating vendor in advance over Lightning."],["Student claims privately","No Bitcoin wallet needed."],["Vendor redeems once","The voucher is checked when the meal is handed over."]].map(([a,b])=><li className="card font-bold" key={a}>{a}<p className="font-normal mt-2">{b}</p></li>)}</ol>
 <h2>Impact so far in this demo</h2><Stats d={stats(s)}/>
 <h2>Demo vendors</h2><div className="grid2">{vendors.map(v=><div className="card" key={v.id}><h3>{v.name}</h3><p>{v.campus}. Receives prepayment and redeems valid vouchers.</p></div>)}</div>
 <div className="grid2"><div className="card bg-[#174D36]! text-white"><Zap className="text-[#F7931A]"/><h3>Why Lightning</h3><p>It suits small payments from compatible wallets anywhere. It is not guaranteed to be free or instant.</p></div><div className="card"><ShieldCheck/><h3>Privacy and accountability</h3><p>Sponsors see counts, never student names. Redemptions are vendor confirmations, not independently verified consumption.</p></div></div><Faq/></>}

function Sponsor({s,update}:P){const[vendor,setV]=useState("a"),[meal,setM]=useState("rice"),[qty,setQ]=useState(3),router=useRouter();
 const mine=s.orders.filter(o=>!o.seed),total=qty*M(meal).sats;
 const create=()=>{const id=code();update(x=>({...x,orders:[...x.orders,{id,vendor,meal,qty,sats:M(meal).sats,paid:false,at:Date.now()}]}));router.push("/sponsor/"+id)};
 return <><h2>Sponsor dashboard</h2><Stats d={stats(s,mine)}/><div className="grid2 items-start">
 <div className="card space-y-3"><label className="block">Campus and vendor<select value={vendor} onChange={e=>setV(e.target.value)}>{vendors.map(v=><option key={v.id} value={v.id}>{v.campus}: {v.name}</option>)}</select></label>
  <label className="block">Meal<select value={meal} onChange={e=>setM(e.target.value)}>{meals.map(m=><option key={m.id} value={m.id}>{m.name}, {m.sats} test sats</option>)}</select></label>
  <label className="block">Number of meals (1 to 50)<input type="number" min={1} max={50} value={qty||""} onChange={e=>setQ(Math.min(50,Math.max(0,Math.floor(+e.target.value))))}/></label>
  <p className="text-2xl font-extrabold">{total.toLocaleString()} test sats</p><button className="btn alt w-full" disabled={!qty} onClick={create}>Create simulated invoice</button></div>
 <p className="card">After you create an invoice, it opens on its own page. You can return to it from your history.</p></div>
 <h2>Sponsorship history</h2>{!mine.length&&<Empty t="No sponsorships yet. Fund your first meals above."/>}{mine.map(o=>{const d=stats(s,[o]);return <button key={o.id} className="card w-full text-left cursor-pointer" onClick={()=>router.push("/sponsor/"+o.id)}><b>{o.qty} × {M(o.meal).name}</b><p>{o.paid?`Paid (simulated): ${d.Funded} funded, ${d.Claimed} claimed, ${d.Redeemed} redeemed, ${d.Funded-d.Redeemed} remaining`:"Pending. Select to resume payment."}</p></button>})}</>}

function Student({s,update}:P){const[msg,setMsg]=useState("");
 const today=s.vouchers.some(v=>new Date(v.at).toDateString()===new Date().toDateString()),held=s.vouchers.some(v=>!v.redeemed&&active(v));
 const claim=(vendor:string,meal:string)=>{update(x=>{const o=[...x.orders].sort((a,b)=>+!!a.seed-+!!b.seed).find(o=>o.vendor===vendor&&o.meal===meal&&stats(x,[o]).Available>0);
  if(!o||!x.eligible||x.suspended.includes(vendor)||x.vouchers.some(v=>new Date(v.at).toDateString()===new Date().toDateString()||(!v.redeemed&&active(v))))return x;
  return{...x,vouchers:[...x.vouchers,{code:code(),order:o.id,at:Date.now(),expires:Date.now()+72e5}]}});setMsg("Your meal is already paid for. Show the code below to the vendor.")};
 return <><h2>Student dashboard</h2><div className="card flex flex-wrap justify-between gap-3"><p><b>{s.eligible?"Eligible":"Approval pending"}</b> at Campus North. One claim per day.</p><button className="underline cursor-pointer" onClick={()=>update(x=>({...x,eligible:!x.eligible}))}>Demo: switch eligibility</button></div>
 <p role="status">{msg||(today?"You have used today’s claim. Reset demo data to try again.":held?"You have an active voucher.":"")}</p>
 <h3>Funded meals</h3><div className="grid2">{vendors.flatMap(v=>meals.map(m=>{const n=stats(s,s.orders.filter(o=>o.vendor===v.id&&o.meal===m.id)).Available;return n||s.orders.some(o=>o.paid&&o.vendor===v.id&&o.meal===m.id)?<div className="card space-y-2" key={v.id+m.id}><h3>{m.name}</h3><p>{v.name}, {v.campus}. {n} available</p><button className="btn" disabled={!n||!s.eligible||today||held||s.suspended.includes(v.id)||v.campus!=="Campus North"} onClick={()=>claim(v.id,m.id)}>{v.campus!=="Campus North"?"Other campus":n?"Claim meal":"Unavailable"}</button></div>:null}))}</div>
 <h3>My vouchers</h3>{!s.vouchers.length&&<Empty t="No vouchers yet. Claim a funded meal above."/>}{[...s.vouchers].reverse().map(v=>{const o=s.orders.find(o=>o.id===v.order)!,st=status(v);return <details className="card" key={v.code} open={st==="Claimed"}><summary className="cursor-pointer font-bold">{M(o.meal).name}: {st}</summary><div className="text-center space-y-3 pt-3">{st==="Claimed"&&<><QRCodeSVG className="mx-auto" size={180} value={v.code}/><p className="text-2xl font-extrabold break-all">{v.code}</p><button className="underline mr-4 cursor-pointer" onClick={()=>navigator.clipboard?.writeText(v.code).then(()=>setMsg("Code copied."))}>Copy code</button><button className="underline cursor-pointer" onClick={()=>update(x=>({...x,vouchers:x.vouchers.map(y=>y.code===v.code?{...y,expires:0}:y)}))}>Demo: expire now</button></>}<p>{V(o.vendor).name}. {st==="Claimed"?"Expires "+new Date(v.expires).toLocaleString():st==="Expired"?"The meal went back to available stock.":"Meal handed over."}</p></div></details>})}</>}

function Vendor({s,update}:P){const[id,setId]=useState("a"),[input,setIn]=useState(""),[checked,setC]=useState<string>(),[done,setDone]=useState(false),[cam,setCam]=useState(false);
 const own=s.orders.filter(o=>o.vendor===id),ids=own.map(o=>o.id),mine=s.vouchers.filter(v=>ids.includes(v.order));
 const v=s.vouchers.find(v=>v.code===checked),problem=s.suspended.includes(id)?"This vendor is suspended.":!v?"Code not found.":!ids.includes(v.order)?"This voucher is not valid for this vendor.":v.redeemed?"This voucher has already been redeemed.":v.expires<=Date.now()?"This voucher has expired.":"";
 const check=(c:string)=>{setIn(c);setC(c.trim().toUpperCase());setDone(false)};
 const redeem=()=>{let ok=false;update(x=>({...x,vouchers:x.vouchers.map(y=>{if(y.code!==checked||y.redeemed||y.expires<=Date.now())return y;ok=true;return{...y,redeemed:Date.now()}})}));setDone(ok)};
 return <><h2>Vendor dashboard</h2><label>Signed in as (demo)<select value={id} onChange={e=>{setId(e.target.value);setC(undefined)}}>{vendors.map(v=><option value={v.id} key={v.id}>{v.name}</option>)}</select></label><Stats d={stats(s,own)}/>
 <form className="card space-y-3" onSubmit={e=>{e.preventDefault();check(input)}}><label>Voucher code<input value={input} onChange={e=>setIn(e.target.value)} placeholder="SM-…"/></label><div className="flex flex-wrap gap-3"><button className="btn" disabled={!input.trim()}>Verify code</button><button type="button" className="btn alt" onClick={()=>check([...mine].reverse().find(v=>status(v)==="Claimed")?.code??"NO-VOUCHER")}>Simulate QR scan</button><button type="button" className="underline cursor-pointer" onClick={()=>setCam(!cam)}>{cam?"Close camera":"Scan with camera"}</button></div>{cam&&<Camera onCode={c=>{setCam(false);check(c)}}/>}
 <div aria-live="polite">{done?<p className="text-xl font-extrabold text-[#174D36]">✓ Redeemed. The meal is recorded as handed over.</p>:checked&&(problem?<p className="text-red-800 font-bold">✕ {problem}</p>:<div className="space-y-2"><p className="font-bold">✓ Valid voucher. Confirm only when you hand over the meal.</p><p>{M(s.orders.find(o=>o.id===v!.order)!.meal).name}</p><button type="button" className="btn" onClick={redeem}>Confirm handover</button></div>)}</div></form>
 <h3>Recent redemptions</h3>{!mine.some(v=>v.redeemed)&&<Empty t="No redemptions yet."/>}{mine.filter(v=>v.redeemed).sort((a,b)=>b.redeemed!-a.redeemed!).map(v=><p className="card" key={v.code}>{M(s.orders.find(o=>o.id===v.order)!.meal).name}, {new Date(v.redeemed!).toLocaleString()}</p>)}</>}

function Impact({s}:{s:State}){const[c,setC]=useState("All campuses");
 const orders=s.orders.filter(o=>o.paid&&(c==="All campuses"||V(o.vendor).campus===c));
 const sum=(a:Order[])=>a.reduce((n,o)=>n+o.qty*o.sats,0).toLocaleString();
 return <><h2>Impact dashboard</h2><p>Seeded demonstration data plus your simulated actions. This is not real-world impact.</p><select aria-label="Campus" value={c} onChange={e=>setC(e.target.value)}><option>All campuses</option>{vendors.map(v=><option key={v.id}>{v.campus}</option>)}</select><Stats d={stats(s,orders)}/>
 <div className="grid2"><div className="card"><h3>Contributions (test sats)</h3><p>Seeded: {sum(orders.filter(o=>o.seed))}</p><p>Your simulated sponsorships: {sum(orders.filter(o=>!o.seed))}</p></div>
 <div className="card"><h3>Vendor and campus activity</h3>{vendors.map(v=>{const d=stats(s,orders.filter(o=>o.vendor===v.id));return <div key={v.id} className="mt-3"><p>{v.name}, {v.campus}: {d.Redeemed} of {d.Funded} redeemed</p><progress className="w-full accent-[#174D36]" value={d.Redeemed} max={d.Funded||1}/></div>})}</div></div></>}
