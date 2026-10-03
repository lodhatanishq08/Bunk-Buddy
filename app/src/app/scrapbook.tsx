"use client";

import { ChangeEvent, CSSProperties, PointerEvent, useEffect, useRef, useState } from 'react';
import stickerLibrary from '@/lib/stickers.json';
import VintageSticker from './vintage-sticker';
import { blankBook, newEntry, readBook, writeBook, validateBackup, type ScrapbookData, type ScrapEntry, type PlacedSticker } from '@/lib/scrapbook';

const categories = ['All', ...new Set(stickerLibrary.map(s=>s.category))];
const lotus = '/stickers-v2/lotus-vine.png';
const art = (id:string) => stickerLibrary.find(s=>s.id===id)!;
const clamp = (v:number,min:number,max:number) => Math.min(max,Math.max(min,v));
const stickerMap = new Map(stickerLibrary.map(s=>[s.id,s]));
const fileData = (file:File) => new Promise<string>((resolve,reject)=>{ const reader = new FileReader(); reader.onload=()=>resolve(String(reader.result)); reader.onerror=()=>reject(new Error('Could not read this picture.')); reader.readAsDataURL(file); });

export default function Scrapbook({userId}:{userId:string}) {
  const [book,setBook] = useState<ScrapbookData>(blankBook);
  const bookRef = useRef(book);
  const [ready,setReady] = useState(false);
  const [open,setOpen] = useState(false);
  const [flutter,setFlutter] = useState(0);
  const [page,setPage] = useState(0);
  const [turning,setTurning] = useState<'forward'|'backward'|null>(null);
  const bookElement = useRef<HTMLDivElement>(null);
  const turnLayer = useRef<HTMLDivElement>(null);
  const turnTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(()=>()=>turnTimers.current.forEach(clearTimeout),[]);
  const [compact,setCompact] = useState(false);
  const [side,setSide] = useState<"left"|"right">("left");
  const spaceElement = useRef<HTMLElement>(null);
  const stickerDialog = useRef<HTMLDialogElement>(null);
  const stickerTrigger = useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const element=spaceElement.current;if(!element)return;
    const observer=new ResizeObserver(([record])=>setCompact(record.contentRect.width<=680));
    observer.observe(element);return()=>observer.disconnect();
  },[]);
  const [tray,setTray] = useState(false);
  useEffect(()=>{
    const dialog=stickerDialog.current;if(!dialog)return;
    if(tray){dialog.showModal();const before=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=before;dialog.close();};}
  },[tray]);
  const [category,setCategory] = useState('All');
  const [search,setSearch] = useState('');
  const [selected,setSelected] = useState<string|null>(null);
  const [status,setStatus] = useState('Opening your keepsake box…');
  const [error,setError] = useState('');
  const [uploading,setUploading] = useState(false);
  const [restore,setRestore] = useState<ScrapbookData|null>(null);
  const [deletePage,setDeletePage] = useState(false);
  const version = useRef(0);
  const pageCanvas = useRef<HTMLDivElement>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const drag = useRef<{id:string;x:number;y:number;left:number;top:number;w:number;h:number}|null>(null);
  useEffect(()=>{
    let alive=true;
    readBook(userId).then(saved=>{if(alive){bookRef.current=saved;setBook(saved);setReady(true);setStatus('Saved in this browser');}}).catch(()=>{if(alive){setError('Your scrapbook could not be loaded. Reload this page to try again; existing data has not been replaced.');setStatus('Storage unavailable');}});
    return ()=>{alive=false;};
  },[userId]);
  function update(fn:(b:ScrapbookData)=>ScrapbookData) {
    if(!ready) return;
    const next=fn(bookRef.current);bookRef.current=next;setBook(next);
    const revision=++version.current;setStatus('Saving…');
    void writeBook(next,userId).then(()=>{if(revision===version.current)setStatus('Saved in this browser');}).catch(()=>{if(revision===version.current){setStatus('Not saved — download a backup');setError('Browser storage could not save your latest changes. Download a backup before leaving this section.');}});
  }
  const entry=page ? book.entries[page-1] : undefined;
  const placements=entry?.stickers ?? book.frontStickers;
  const active=placements.find(s=>s.id===selected);
  function editEntry(patch:Partial<ScrapEntry>) { const id=entry?.id;if(id)update(b=>({...b,entries:b.entries.map(e=>e.id===id?{...e,...patch}:e)})); }
  function editPlacements(fn:(s:PlacedSticker[])=>PlacedSticker[]) {
    const id=entry?.id;
    update(b=>id?{...b,entries:b.entries.map(e=>e.id===id?{...e,stickers:fn(e.stickers)}:e)}:{...b,frontStickers:fn(b.frontStickers)});
  }
  function changeSticker(patch:Partial<PlacedSticker>) { editPlacements(items=>items.map(s=>s.id===selected?{...s,...patch}:s)); }
  function go(next:number, animate=true, nextSide:"left"|"right"="left"){
    if(turning || (next===page && (!compact || nextSide===side)))return;
    setSelected(null);setDeletePage(false);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const change=()=>{setPage(next);setSide(nextSide);};
    if(!animate || !open || reduced){change();return;}
    const direction=(next*2+(nextSide==="right"?1:0))>(page*2+(side==="right"?1:0))?'forward':'backward';
    const source=bookElement.current?.querySelector(compact?'.scrap-page.mobile-visible':direction==='forward'?'.scrap-right':'.scrap-left') as HTMLElement|null;
    const layer=turnLayer.current;
    if(!source || !layer){change();return;}
    if(compact)bookElement.current?.scrollIntoView({behavior:"instant",block:"start"});
    const copy=source.cloneNode(true) as HTMLElement;
    Object.assign(layer.style,{width:source.offsetWidth+"px",height:source.offsetHeight+"px",left:source.offsetLeft+"px",top:source.offsetTop+"px"});
    const originals=source.querySelectorAll('input,textarea');
    copy.querySelectorAll('input,textarea').forEach((field,i)=>{
      const original=originals[i] as HTMLInputElement|HTMLTextAreaElement;
      if(field instanceof HTMLTextAreaElement) field.textContent=original.value;
      else (field as HTMLInputElement).value=original.value;
      field.setAttribute('tabindex','-1');
    });
    copy.querySelectorAll('[id]').forEach(element=>element.removeAttribute('id'));
    copy.classList.add('fold-face','fold-front');copy.inert=true;
    const back=document.createElement('div');back.className='fold-face fold-back';
    const vine=document.createElement('img');vine.src='/stickers-v2/lotus-vine.png';vine.alt='';back.append(vine);
    layer.replaceChildren(copy,back);
    setTurning(direction);
    turnTimers.current=[
      setTimeout(change,430),
      setTimeout(()=>{setTurning(null);layer.replaceChildren();turnTimers.current=[];},900)
    ];
  }
  function previous(){if(compact && side==="right")go(page,true,"left");else go(page-1,true,compact?"right":"left");}
  function next(){if(compact && side==="left")go(page,true,"right");else go(page+1,true,"left");}
  function showStickers(){if(compact)setSide("right");setTray(true);}
  function addPage(){if(turning||!ready)return;if(book.entries.length>=500){setError('This book has reached 500 memories. Download a backup before starting a new book.');return;}update(b=>({...b,entries:[...b.entries,newEntry()]}));go(bookRef.current.entries.length);setOpen(true);}
  function addSticker(id:string){if(placements.length>=100){setError('This page already has 100 stickers. Remove one to make room.');return;}const sticker:PlacedSticker={id:crypto.randomUUID(),sticker:id,x:26+(placements.length%4)*15,y:25+(placements.length%3)*22,size:22,rotation:(placements.length%3-1)*9};editPlacements(items=>[...items,sticker]);setSelected(sticker.id);setTray(false);if(compact){setSide("right");requestAnimationFrame(()=>bookElement.current?.scrollIntoView({behavior:"instant",block:"start"}));}}
  function startDrag(event:PointerEvent<HTMLButtonElement>,s:PlacedSticker){
    const rect=pageCanvas.current?.getBoundingClientRect();if(!rect)return;
    event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);setSelected(s.id);
    drag.current={id:s.id,x:event.clientX,y:event.clientY,left:s.x,top:s.y,w:rect.width,h:rect.height};
  }
  function moveDrag(event:PointerEvent<HTMLButtonElement>){
    const d=drag.current;if(!d)return;
    editPlacements(items=>items.map(s=>s.id===d.id?{...s,x:clamp(d.left+(event.clientX-d.x)/d.w*100,8,92),y:clamp(d.top+(event.clientY-d.y)/d.h*100,7,90)}:s));
  }
  async function upload(event:ChangeEvent<HTMLInputElement>){
    const files=Array.from(event.target.files??[]);event.target.value='';const id=entry?.id;if(!id||!files.length)return;
    if(files.length+(entry?.photos.length??0)>4){setError('Add up to four pictures per memory. You can always make another page.');return;}
    if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024)){setError('Choose JPG, PNG, or WebP pictures smaller than 8 MB each.');return;}
    setUploading(true);setError('');
    try {const photos=await Promise.all(files.map(async f=>({id:crypto.randomUUID(),src:await fileData(f),caption:''})));update(b=>({...b,entries:b.entries.map(e=>e.id===id?{...e,photos:[...e.photos,...photos].slice(0,4)}:e)}));}catch{setError('A picture could not be opened. Please try another file.');}finally{setUploading(false);}
  }
  function backup(){
    const blob=new Blob([JSON.stringify(bookRef.current)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='my-little-scrapbook.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function importBook(event:ChangeEvent<HTMLInputElement>){
    const file=event.target.files?.[0];event.target.value='';if(!file)return;
    if(file.size>150*1024*1024){setError('This backup is too large to restore here (150 MB maximum).');return;}
    try{setRestore(validateBackup(JSON.parse(await file.text())));setError('');}catch(e){setError(e instanceof Error?e.message:'This backup could not be read.');}
  }
  const footer=(number:string)=><><img className="page-lotus-vine" src={lotus} alt="" aria-hidden="true"/><div className="scrap-page-foot"><span>{number}</span><span>little things, kept</span></div></>;

  return <section ref={spaceElement} className="scrap-space" aria-label="Personal scrapbook">
    <div className="scrap-heading"><div><p className="scrap-kicker">THE THINGS YOU WANT TO KEEP</p><h1>A little book of <em>wonders.</em></h1><p>Gather the moments. Press the flowers. Keep a little magic.</p></div><span className="scrap-edition">YOUR PERSONAL<br/>KEEPSAKE · VOL. 01</span></div>
    <div className="scrap-actions">
      <div className="scrap-primary-actions">
        <button className="scrap-new-memory" disabled={!ready||!!turning} onClick={addPage}>＋ New memory</button>
        {open&&<button ref={stickerTrigger} disabled={!ready||!!turning} aria-haspopup="dialog" aria-expanded={tray} onClick={showStickers}>❀ Stickers</button>}
        {!open&&<button disabled={!ready} onClick={()=>{setOpen(true);setFlutter(n=>n+1);}}>Open book</button>}
      </div>
      <details className="scrap-more"><summary>More ···</summary><div>
        {open&&<button disabled={!!turning} onClick={()=>{setOpen(false);setSelected(null);}}>Close book</button>}
        <button disabled={!ready||!!turning} onClick={backup}>Download backup</button>
        <button disabled={!ready||!!turning} onClick={()=>importInput.current?.click()}>Restore backup</button>
      </div></details>
      <input ref={importInput} type="file" accept=".json,application/json" onChange={importBook} hidden/>
    </div>
    {open&&compact&&<div className="scrap-page-tabs" aria-label="Memory sides"><button disabled={!!turning} aria-pressed={side==="left"} onClick={()=>go(page,true,"left")}>{page===0?"About me":"Write"}</button><button disabled={!!turning} aria-pressed={side==="right"} onClick={()=>go(page,true,"right")}>{page===0?"Opening note":"Photos & stickers"}</button></div>}
    {error&&<div className="scrap-notice" role="alert">{error}<button aria-label="Dismiss message" onClick={()=>setError('')}>×</button></div>}
    {restore&&<div className="scrap-notice" role="alert"><div>This backup has {restore.entries.length} memories. Restoring replaces this book. Download your current backup first if you want to keep it.</div><button onClick={backup}>Back up current book</button><button onClick={()=>{update(()=>restore);setRestore(null);go(0,false);setOpen(true);}}>Replace with backup</button><button onClick={()=>setRestore(null)}>Cancel</button></div>}
    <div className={'scrap-stage '+(open?'is-open':'is-closed')}>
      <div className="scrap-ambient" aria-hidden="true"><VintageSticker asset={art("v2-botanicals-1")} className="ambient-flower"/><VintageSticker asset={art("v2-garden-4")} className="ambient-butterfly"/><span>✧</span></div>
      {!open?<button className="scrap-cover" disabled={!ready||!!turning} onClick={()=>{setOpen(true);setFlutter(n=>n+1);}} aria-label="Open your scrapbook">
        <span className="cover-stitch"/><span className="cover-corners">✧</span><span className="cover-small">A COLLECTION OF SMALL, BEAUTIFUL THINGS</span><VintageSticker className="cover-fairy" asset={art("v2-fairies-3")} label="A vintage fairy sitting on a crescent moon"/><span className="cover-title">The little<br/><em>scrapbook</em></span><span className="cover-owner">{book.profile.name?`belonging to ${book.profile.name}`:'your stories bloom here'}</span><VintageSticker className="cover-lotus" asset={art("v2-lotuses-2")} label="Blush lotus"/><span className="cover-open">UNTIE THE RIBBON & STEP INSIDE ↗</span><span className="cover-ribbon"/></button>:
      <div ref={bookElement} className={'scrap-book '+(compact?'is-compact ':'')+(turning?'is-turning turn-'+turning:'')} inert={turning?true:undefined}>
        <article className={"scrap-page scrap-left "+(side==="left"?"mobile-visible":"")}>
          {page===0?<><p className="scrap-kicker">EVERY STORY STARTS WITH SOMEONE</p><h2>This book<br/>belongs to <em>you.</em></h2><p className="scrap-handwritten">A few little things about its keeper.</p><div className="scrap-profile">{(['name','birthday','phone','hobbies'] as const).map(field=><label key={field}>{({name:'My name',birthday:'My birthday',phone:'My phone number',hobbies:'Things I love'})[field]}{field==='hobbies'?<textarea maxLength={2000} placeholder="Painting, moonlit walks, collecting flowers…" value={book.profile[field]} onChange={e=>update(b=>({...b,profile:{...b.profile,[field]:e.target.value}}))}/>:<input type={field==='birthday'?'date':field==='phone'?'tel':'text'} maxLength={field==='name'?100:50} placeholder={field==='name'?'Your name, in your own handwriting…':field==='phone'?'Only if you’d like to add it':''} value={book.profile[field]} onChange={e=>update(b=>({...b,profile:{...b.profile,[field]:e.target.value}}))}/>}</label>)}</div><p className="scrap-private">These details are optional and stored in this browser.</p></>:<><p className="scrap-kicker">A MOMENT WORTH KEEPING</p><label className="scrap-date">Date<input aria-label="Memory date" type="date" value={entry?.date??''} onChange={e=>editEntry({date:e.target.value})}/></label><input className="scrap-memory-title" aria-label="Memory title" placeholder="Give this day a name…" maxLength={200} value={entry?.title??''} onChange={e=>editEntry({title:e.target.value})}/><textarea className="scrap-story" aria-label="Memory story" placeholder="What made this moment yours? A place, a feeling, something you never want to forget…" maxLength={20000} value={entry?.text??''} onChange={e=>editEntry({text:e.target.value})}/><div className="scrap-memory-bottom"><span>Memory {String(page).padStart(2,'0')}</span><button onClick={()=>setDeletePage(true)}>Remove this memory</button></div>{deletePage&&<div className="scrap-delete" role="alert">Remove this memory and its pictures?<button onClick={()=>{update(b=>({...b,entries:b.entries.filter(e=>e.id!==entry?.id)}));go(Math.max(0,page-1),false);}}>Yes, remove</button><button onClick={()=>setDeletePage(false)}>Keep it</button></div>}</>}
          {footer(page===0?'01':String(page*2+1).padStart(2,'0'))}
        </article>
        <article className={"scrap-page scrap-right "+(side==="right"?"mobile-visible":"")}>
          <div className="scrap-canvas" ref={pageCanvas}>
          {page===0?<div className="scrap-dedication"><VintageSticker asset={art("v2-fairies-4")} className="dedication-fairy" label="A bluebell fairy"/><p className="scrap-kicker">LET LIFE LEAVE LITTLE TRACES</p><h2>Some days<br/>deserve to be<br/><em>pressed between<br/>pages.</em></h2><textarea aria-label="Opening page note" placeholder="A wish, a promise, a little note to your future self…" maxLength={20000} value={book.dedication} onChange={e=>update(b=>({...b,dedication:e.target.value}))}/><VintageSticker className="dedication-flower" asset={art("v2-botanicals-1")} label="Vintage pink roses"/></div>:<div className={'scrap-photos '+((entry?.photos.length??0)>1?'many-photos':'')}>
            {(entry?.photos??[]).map((photo,i)=><figure className="scrap-polaroid" key={photo.id}><span className="photo-tape" aria-hidden="true"/><img className="memory-photo" src={photo.src} alt={photo.caption||`Memory photograph ${i+1}`}/><textarea aria-label={`Caption for picture ${i+1}`} placeholder="A little caption underneath…" maxLength={2000} value={photo.caption} onChange={e=>editEntry({photos:entry!.photos.map(p=>p.id===photo.id?{...p,caption:e.target.value}:p)})}/><button className="remove-photo" aria-label={`Remove picture ${i+1}`} onClick={()=>editEntry({photos:entry!.photos.filter(p=>p.id!==photo.id)})}>×</button></figure>)}
            {(entry?.photos.length??0)<4&&<label className={'scrap-upload '+(uploading?'uploading':'')}><span>＋</span><strong>{uploading?'Tucking your pictures in…':entry?.photos.length?'Add another picture':'A little piece of your day'}</strong><small>Choose up to 4 photos · JPG, PNG, WebP · 8 MB each</small><input aria-label="Add memory pictures" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading} onChange={upload}/></label>}
          </div>}
          <div className="scrap-sticker-layer">{placements.map(s=>{const asset=stickerMap.get(s.sticker);return asset&&<button key={s.id} className={'placed-sticker '+(selected===s.id?'selected':'')} aria-label={`${asset.name}; drag to move or use arrow keys`} aria-pressed={selected===s.id} style={{left:`${s.x}%`,top:`${s.y}%`,width:`${s.size}%`,transform:`translate(-50%,-50%) rotate(${s.rotation}deg)`}} onClick={()=>setSelected(s.id)} onPointerDown={e=>startDrag(e,s)} onPointerMove={moveDrag} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onKeyDown={e=>{const delta:{[key:string]:[number,number]}={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]};if(delta[e.key]){e.preventDefault();editPlacements(items=>items.map(p=>p.id===s.id?{...p,x:clamp(p.x+delta[e.key][0],8,92),y:clamp(p.y+delta[e.key][1],7,90)}:p));}if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();editPlacements(items=>items.filter(p=>p.id!==s.id));setSelected(null);}}}><VintageSticker asset={asset}/></button>;})}</div>
          </div>
          {footer(page===0?'02':String(page*2+2).padStart(2,'0'))}
        </article>
        <div ref={turnLayer} className="scrap-turn-sheet" aria-hidden="true"/>
      </div>}
      {open&&flutter>0&&<div key={flutter} className="scrap-flutter" aria-hidden="true">{Array.from({length:15},(_,i)=><VintageSticker key={i} asset={art(['v2-fairies-11','v2-garden-4','v2-botanicals-1','v2-lotuses-2','v2-botanicals-20'][i%5])} style={{'--drift':`${(i%5-2)*160}px`,'--lift':`${-220-(i%4)*90}px`,'--turn':`${(i%2?1:-1)*(35+i*12)}deg`,'--delay':`${i*.055}s`,left:`${38+(i%5)*5}%`} as CSSProperties}/>)}</div>}
    </div>
    {open&&<><div className="scrap-pagination"><button disabled={(page===0&&(!compact||side==="left"))||!!turning} onClick={previous}>← Previous</button><select aria-label="Choose scrapbook page" disabled={!!turning} value={page} onChange={e=>go(Number(e.target.value),true,"left")}><option value={0}>The opening pages</option>{book.entries.map((e,i)=><option key={e.id} value={i+1}>{i+1}. {e.title||e.date||'Untitled memory'}</option>)}</select><button disabled={(page>=book.entries.length&&(!compact||side==="right"))||!!turning} onClick={next}>Next →</button></div>
    {active&&<div className="sticker-controls"><span>{stickerMap.get(active.sticker)?.name}</span><label>Size<input aria-label="Sticker size" type="range" min="8" max="40" value={active.size} onChange={e=>changeSticker({size:Number(e.target.value)})}/></label><label>Tilt<input aria-label="Sticker rotation" type="range" min="-180" max="180" value={active.rotation} onChange={e=>changeSticker({rotation:Number(e.target.value)})}/></label><button onClick={()=>{editPlacements(items=>items.filter(s=>s.id!==selected));setSelected(null);}}>Remove</button><button onClick={()=>setSelected(null)}>Done</button></div>}
    {tray&&<dialog ref={stickerDialog} className="scrap-sticker-box" aria-label="Sticker box" onCancel={()=>setTray(false)} onClose={()=>{setTray(false);stickerTrigger.current?.focus({preventScroll:true});}}><div className="sticker-box-heading"><div><p className="scrap-kicker">A DRAWER FULL OF LITTLE TREASURES</p><h2>The sticker box <span>{stickerLibrary.length} vintage stickers</span></h2></div><button onClick={()=>setTray(false)} aria-label="Close sticker box">×</button></div><p>Tap to place a sticker. The drawer will close so you can drag, resize, or rotate it.</p><div className="sticker-search"><input aria-label="Search stickers" placeholder="Find something lovely…" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="sticker-filters">{categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="sticker-grid" inert={turning?true:undefined}>{stickerLibrary.filter(s=>(category==='All'||s.category===category)&&s.name.toLowerCase().includes(search.toLowerCase())).map(s=><button key={s.id} title={s.name} aria-label={`Add ${s.name}`} onClick={()=>addSticker(s.id)}><VintageSticker asset={s}/><span>{s.name}</span></button>)}{!stickerLibrary.some(s=>(category==='All'||s.category===category)&&s.name.toLowerCase().includes(search.toLowerCase()))&&<p>No stickers found. Try a flower or a colour.</p>}</div></dialog>}</>}
    <div className="scrap-save"><span role="status">{status}</span><span>Local to this browser · Back up your book to keep a copy of your photos and details.</span></div>
  </section>;
}
