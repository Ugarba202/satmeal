"use client";
import {useEffect,useState} from "react";
export const vendors=[{id:"a",name:"Demo Kitchen A",campus:"Campus North"},{id:"b",name:"Demo Kitchen B",campus:"Campus South"}];
export const meals=[{id:"rice",name:"Jollof rice and chicken",sats:1500},{id:"beans",name:"Beans and plantain",sats:1000},{id:"swallow",name:"Tuwo and vegetable soup",sats:1200}];
export type Order={id:string;vendor:string;meal:string;qty:number;sats:number;paid:boolean;at:number;seed?:boolean;exp?:number;unknown?:boolean};
export type Voucher={code:string;order:string;at:number;expires:number;redeemed?:number};
export type State={orders:Order[];vouchers:Voucher[];eligible:boolean;suspended:string[];log:string[]};
const seed=():State=>({eligible:true,suspended:[],log:[],vouchers:[],orders:vendors.map((v,i)=>({id:"SEED-"+v.id,vendor:v.id,meal:meals[i].id,qty:4,sats:meals[i].sats,paid:true,at:Date.now(),seed:true}))});
const KEY="satsmeal-v1";
export const active=(v:Voucher)=>!!v.redeemed||v.expires>Date.now();
export const status=(v:Voucher)=>v.redeemed?"Redeemed":v.expires>Date.now()?"Claimed":"Expired";
export function stats(s:State,orders=s.orders){const ids=new Set(orders.filter(o=>o.paid).map(o=>o.id));
 const funded=orders.reduce((n,o)=>n+(o.paid?o.qty:0),0),held=s.vouchers.filter(v=>ids.has(v.order)&&active(v)),redeemed=held.filter(v=>v.redeemed).length;
 return {Funded:funded,Available:funded-held.length,Claimed:held.length-redeemed,Redeemed:redeemed}}
export const code=()=>"SM-"+Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>b.toString(36).padStart(2,"0")).join("").toUpperCase();
/** Every write re-reads storage first, so separate tabs cannot redeem or claim twice. Replace with API calls. */
export function useStore(){const[s,set]=useState<State|null>(null);
 const read=():State=>{try{return{...seed(),...JSON.parse(localStorage.getItem(KEY)!)}}catch{return seed()}};
 const update=(f:(x:State)=>State)=>{const p=read(),n=f(p),e:string[]=[];
  for(const o of n.orders){const b=p.orders.find(y=>y.id===o.id);if(!b&&!o.seed)e.push("Invoice created "+o.id);if(o.paid&&b&&!b.paid)e.push("Payment settled (simulated) "+o.id)}
  for(const v of n.vouchers){const b=p.vouchers.find(y=>y.code===v.code);if(!b&&p.vouchers.length<n.vouchers.length)e.push("Meal claimed");if(v.redeemed&&b&&!b.redeemed)e.push("Meal redeemed")}
  n.log=[...e.map(t=>new Date().toLocaleTimeString()+" "+t),...n.log].slice(0,30);try{localStorage.setItem(KEY,JSON.stringify(n))}catch{}set(n)};
 useEffect(()=>{update(x=>x);const sync=()=>set(read());addEventListener("storage",sync);const t=setInterval(sync,15000);return()=>{removeEventListener("storage",sync);clearInterval(t)}},[]);
 return{s,update,reset:()=>update(seed)}}
