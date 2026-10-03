"use client";
import { useEffect, useState } from "react";
import { userStorageKey } from "@/lib/user-storage";
function localDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
export default function Journal({legacyReflection,userId}:{legacyReflection:string;userId:string}){
 const storageKey=userStorageKey(userId,"journal");
 const [date,setDate]=useState("");
 const [entries,setEntries]=useState<Record<string,string>>({});
 const [ready,setReady]=useState(false);
 const [status,setStatus]=useState("Loading your journal…");
 useEffect(()=>{
  const day=localDate();setDate(day);
  try{
   const saved=localStorage.getItem(storageKey);
   if(saved){const parsed=JSON.parse(saved);if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)||!Object.values(parsed).every(v=>typeof v==="string"))throw new Error("Invalid journal");setEntries(parsed);}
   else if(legacyReflection)setEntries({[day]:legacyReflection});
   setStatus("Saved in this browser");setReady(true);
  }catch{setStatus("Your saved journal could not be opened. Please refresh before writing.");}
 },[legacyReflection,storageKey]);
 function write(value:string){
  const next={...entries,[date]:value};setEntries(next);
  try{localStorage.setItem(storageKey,JSON.stringify(next));setStatus("Saved in this browser");}
  catch{setStatus("Not saved — browser storage is unavailable. Copy your writing before closing.");}
 }
 return <section className="quiet-journal" aria-label="Journal"><div className="journal-tools"><span>JUST FOR YOU</span><label><span className="visually-hidden">Journal date</span><input aria-label="Journal date" type="date" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value);}} disabled={!ready}/></label></div><h1>What’s on your mind?</h1><p>No perfect words needed. Just yours.</p><textarea aria-label="Journal entry" value={entries[date]||""} onChange={e=>write(e.target.value)} disabled={!ready} placeholder="Start anywhere…" spellCheck/><footer role="status">{status}</footer></section>;
}
