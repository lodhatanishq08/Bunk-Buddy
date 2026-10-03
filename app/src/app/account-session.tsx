"use client";
import { useEffect } from "react";
export default function AccountSession({userId}:{userId:string}) {
  useEffect(()=>{
    let disposed=false;
    async function check(){
      try {
        const response=await fetch("/api/auth/session",{cache:"no-store"});
        if(!response.ok && response.status!==401)return;
        const session=await response.json();
        if(!disposed && session.userId!==userId)window.location.replace("/login");
      }catch{/* A temporary offline connection does not erase local work. */}
    }
    const visible=()=>{if(document.visibilityState==="visible")void check();};
    const restored=(event:PageTransitionEvent)=>{if(event.persisted)window.location.reload();};
    window.addEventListener("focus",check);
    window.addEventListener("pageshow",restored);
    document.addEventListener("visibilitychange",visible);
    const timer=setInterval(visible,60000);
    return ()=>{disposed=true;clearInterval(timer);window.removeEventListener("focus",check);window.removeEventListener("pageshow",restored);document.removeEventListener("visibilitychange",visible);};
  },[userId]);
  return null;
}
