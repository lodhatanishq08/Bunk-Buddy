"use client";
import { useState } from "react";
import { userStorageKey } from "@/lib/user-storage";
import { readBook, writeBook } from "@/lib/scrapbook";

// Only shown to the owner. Shared demo data is never assigned to the next person signing in.
export default function LegacyImport({userId}:{userId:string}) {
  const [message,setMessage]=useState("");
  const [pending,setPending]=useState(false);
  async function restore(){
    setPending(true);
    try {
      const legacy=await readBook("personal");
      const current=await readBook(userId);
      const hasBook=(book:typeof current)=>!!(book.entries.length||book.dedication||book.frontStickers.length||Object.values(book.profile).some(Boolean));
      if(hasBook(legacy)&&hasBook(current)){setMessage("You already have a scrapbook in this account. Export the old book from the old version before replacing anything.");return;}
      // Never overwrite account records, and leave all original shared data in place.
      for(const [oldKey,section] of [["campus-compass-demo-v1","tasks"],["bunkbuddy-movies-v1","movies"],["bunkbuddy-journal-v1","journal"]]){
        const saved=localStorage.getItem(oldKey);
        const target=userStorageKey(userId,section);
        const existing=localStorage.getItem(target);
        const emptyTasks=section==="tasks" && existing && JSON.parse(existing).tasks?.length===0;
        if(saved && (!existing||emptyTasks)){JSON.parse(saved);localStorage.setItem(target,saved);}
      }
      if(hasBook(legacy))await writeBook(legacy,userId);
      setMessage("Import complete. Refresh to load your account’s data. The original copy is still kept in this browser.");
    }catch{setMessage("Import could not finish. Your original data is still kept in this browser.");}
    finally{setPending(false);}
  }
  return <details className="legacy-import"><summary>Bring back data from the old demo</summary><p>Only use this on your own browser. Copy its old shared demo data into your account. Existing account records are kept.</p><button className="btn secondary" disabled={pending} onClick={restore}>{pending?"Importing…":"Import my previous data"}</button>{message&&<p role="status">{message}</p>}</details>;
}
