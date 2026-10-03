"use client";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { userStorageKey } from "@/lib/user-storage";
type Movie = { id:string; title:string; genre:string; color:string; watched:boolean; note:string; rating?:number };
const initial:Movie[] = [
{id:"1",title:"Interstellar",genre:"Sci-fi",color:"#253e4a",watched:false,note:"For a night under the stars."},
{id:"2",title:"Spirited Away",genre:"Animation",color:"#718566",watched:false,note:"A little magic, a whole other world."},
{id:"3",title:"The Grand Budapest Hotel",genre:"Comedy",color:"#b16f77",watched:false,note:"Save for a beautifully peculiar evening."},
{id:"4",title:"La La Land",genre:"Romance",color:"#575078",watched:false,note:"Turn the lights down and the music up."},
{id:"5",title:"3 Idiots",genre:"Comedy",color:"#a8783b",watched:false,note:"A college-night classic for the list."},
{id:"6",title:"The Truman Show",genre:"Drama",color:"#477b82",watched:false,note:"Something to think about afterwards."},
{id:"7",title:"Dune",genre:"Sci-fi",color:"#a26743",watched:false,note:"Bring the biggest bowl of popcorn."},
{id:"8",title:"Knives Out",genre:"Mystery",color:"#765445",watched:false,note:"Everyone has a theory."},
{id:"9",title:"Paddington",genre:"Comedy",color:"#844c3b",watched:false,note:"A cosy little pick-me-up."},
{id:"10",title:"Your Name",genre:"Animation",color:"#667b99",watched:false,note:"Keep a little room for wonder."}
];
const genres=["All","Romcom","Thriller","Sci-fi","Animation","Comedy","Romance","Drama","Mystery","Other"];

export default function Movies({userId}:{userId:string}) {
 const key=userStorageKey(userId,"movies");
 const [pendingRemoval,setPendingRemoval]=useState<Movie|null>(null);
 const [removed,setRemoved]=useState<{movie:Movie;index:number}|null>(null);
 const removeDialog=useRef<HTMLDialogElement>(null);
 const [movies,setMovies]=useState<Movie[]>(initial);
 const [loaded,setLoaded]=useState(false);
 const [query,setQuery]=useState("");
 const [genre,setGenre]=useState("All");
 const [status,setStatus]=useState("All");
 const [selected,setSelected]=useState<string|null>(null);
 const [message,setMessage]=useState("");
 const shelf=useRef<HTMLDivElement>(null);
 const [edges,setEdges]=useState({left:false,right:false});
 const dialog=useRef<HTMLDialogElement>(null);
 const input=useRef<HTMLInputElement>(null);
 useEffect(()=>{
  try {const saved=localStorage.getItem(key); if(saved){const data=JSON.parse(saved);if(Array.isArray(data)&&data.every(m=>typeof m.id==="string"&&typeof m.title==="string"&&typeof m.genre==="string"&&/^#[0-9a-f]{6}$/i.test(m.color)&&typeof m.watched==="boolean"&&typeof m.note==="string"))setMovies(data.map(m=>({...m,rating:Number.isInteger(m.rating)&&m.rating>=0&&m.rating<=5?m.rating:0})));}}
  catch {setMessage("Your saved shelf could not be loaded. You can still browse the sample collection.");}
  setLoaded(true);
 },[key]);
 useEffect(()=>{if(loaded)try{localStorage.setItem(key,JSON.stringify(movies));}catch{setMessage("Browser storage is unavailable. Changes will last only while this page is open.");}},[movies,loaded,key]);
 const filtered=movies.filter(m=>m.title.toLowerCase().includes(query.toLowerCase())&&(genre==="All"||m.genre===genre||(genre==="Romcom"&&m.genre==="Romance")||(genre==="Thriller"&&m.genre==="Mystery"))&&(status==="All"||(status==="Watched"?m.watched:!m.watched)));
 const active=filtered.find(m=>m.id===selected);
 const theme = (genre === "All" ? "All" : genre).toLowerCase();
 function updateEdges(){const el=shelf.current;if(el)setEdges({left:el.scrollLeft>2,right:el.scrollLeft+el.clientWidth<el.scrollWidth-2});}
 useEffect(()=>{const el=shelf.current;if(!el)return;const observer=new ResizeObserver(updateEdges);observer.observe(el);updateEdges();return()=>observer.disconnect();},[filtered.length,loaded]);
 function scrollTapes(direction:number){const el=shelf.current;if(el)el.scrollBy({left:direction*Math.max(250,el.clientWidth*.75),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});}
 function selectMovie(id:string){setSelected(selected===id?null:id);}

 function add(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=new FormData(event.currentTarget);
  const title=String(form.get("title")||"").trim();if(!title)return;
  const movie:Movie={id:crypto.randomUUID(),title,genre:String(form.get("genre")),color:String(form.get("color")),note:String(form.get("note")||"").trim(),watched:false};
  setMovies(ms=>[...ms,movie]);setSelected(movie.id);setGenre("All");setStatus("All");setQuery("");dialog.current?.close();event.currentTarget.reset();setMessage("Added to your shelf. Movie night is looking good.");
 }
 function removeMovie(){
  if(!pendingRemoval)return;
  setRemoved({movie:pendingRemoval,index:movies.findIndex(m=>m.id===pendingRemoval.id)});
  setMovies(items=>items.filter(m=>m.id!==pendingRemoval.id));setSelected(null);
  setMessage(`Removed ${pendingRemoval.title} from your shelf.`);
  removeDialog.current?.close();setPendingRemoval(null);
 }
 function undoRemoval(){if(!removed)return;setMovies(items=>{const next=[...items];next.splice(Math.min(removed.index,next.length),0,removed.movie);return next;});setMessage(`Restored ${removed.movie.title}.`);setRemoved(null);}
 function surprise(){const pool=filtered.filter(m=>!m.watched);if(!pool.length){setMessage("No unwatched movies in this view. Try another filter or add a film.");return;}setSelected(pool[Math.floor(Math.random()*pool.length)].id);setMessage("Tonight’s pick is ready below the shelf.");}
 return <section className={"movie-room tape-room theme-"+theme} aria-label="Movie collection">
 <header className="movie-heading"><span className="movie-star" aria-hidden="true">✳</span><p className="eyebrow">THE AFTER-CLASS VIDEO CLUB</p><h1>Press play on <em>a little escape.</em></h1><p>Big feelings. Small screens. A little escape from the everyday.</p><div className="movie-actions"><button className="btn" onClick={()=>{dialog.current?.showModal();input.current?.focus();}}>＋ Add a movie</button><button className="btn secondary" onClick={surprise}>✧ Pick tonight’s film</button></div><span className="movie-count">{movies.length} FILMS · {movies.filter(m=>m.watched).length} WATCHED · ENDLESS POPCORN</span></header>
 <div className="movie-toolbar"><label className="movie-search"><span aria-hidden="true">⌕</span><input aria-label="Search movies" placeholder="Which world are we visiting tonight?" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Watch status" value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Watchlist</option><option>Watched</option></select></div>
 <div className="movie-filters" aria-label="Movie genres">{genres.map(g=><button aria-pressed={genre===g} className={genre===g?"chosen":""} key={g} onClick={()=>setGenre(g)}>{g}</button>)}</div>
 <p className="shelf-instruction">Hover to take a peek. Tap a cassette to pick your film. <span aria-hidden="true">↘</span></p>
 <div className="tape-scroll-controls"><span>{filtered.length} cassettes · swipe or use the arrows</span><div><button aria-label="Scroll cassettes left" disabled={!edges.left} onClick={()=>scrollTapes(-1)}>←</button><button aria-label="Scroll cassettes right" disabled={!edges.right} onClick={()=>scrollTapes(1)}>→</button></div></div>
 <div ref={shelf} onScroll={updateEdges} className="tape-viewport" tabIndex={0} role="region" aria-label="Scrollable cassette collection" onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();scrollTapes(e.key==="ArrowRight"?1:-1);}}}><div className="tape-track">{filtered.map((m,i)=><button key={m.id} className={"vhs-tape "+(selected===m.id?"pulled":"")} style={{"--case":m.color,"--lean":(i%3-1)*1.2+"deg"} as CSSProperties} onClick={()=>selectMovie(m.id)} aria-label={m.title+(m.watched?", watched":", on watchlist")} aria-pressed={selected===m.id}><span className="tape-top"><span>VHS</span><span>BB · {String(i+1).padStart(2,"0")}</span></span><span className="tape-label"><strong>{m.title}</strong><small>{m.genre} / PERSONAL COLLECTION</small></span><span className="tape-window"><span className="tape-reel"/><span className="tape-bridge">BUNKBUDDY<br/>VIDEO CLUB</span><span className="tape-reel"/></span><span className="tape-bottom"><span>{m.watched?"✓ WATCHED":"▷ TO WATCH"}</span><span aria-label={(m.rating||0)+" out of 5 stars"}>{"★".repeat(m.rating||0)}{"☆".repeat(5-(m.rating||0))}</span></span><span className="tape-screw screw-one"/><span className="tape-screw screw-two"/><span className="tape-screw screw-three"/><span className="tape-screw screw-four"/><span className="tape-peek">↗ Open movie</span></button>)}{filtered.length===0&&<div className="movie-empty"><span>☾</span><h2>No tapes in this corner yet.</h2><p>Add one or try another filter.</p><button className="text-button" onClick={()=>{setQuery("");setGenre("All");setStatus("All");}}>Clear filters</button></div>}</div></div>
 <div className="movie-feedback"><p role="status" className="movie-message">{message}</p>{removed && <button className="text-button" onClick={undoRemoval}>Undo removal</button>}</div>
 {active?<article className="movie-details"><div className="movie-mini-poster tape-detail-art" style={{"--case":active.color} as CSSProperties} aria-hidden="true"><span>THE BUNKBUDDY COLLECTION</span><i>◉ ◉</i><strong>{active.title}</strong><small>A GOOD NIGHT IN.</small></div><div className="movie-detail-copy"><span className="eyebrow">NOW IN THE SPOTLIGHT · {active.genre}</span><h2>{active.title}</h2><p>{active.note||"A little space on the shelf, just for this one."}</p><fieldset className="movie-rating"><legend>Your rating</legend><div>{[1,2,3,4,5].map(n=><button key={n} aria-label={"Rate "+active.title+" "+n+" star"+(n===1?"":"s")} aria-pressed={active.rating===n} className={(active.rating||0)>=n?"rated":""} onClick={()=>setMovies(ms=>ms.map(m=>m.id===active.id?{...m,rating:n}:m))}>★</button>)}</div><span aria-live="polite">{active.rating?active.rating+" / 5 · your verdict":"Not rated yet"}</span>{!!active.rating&&<button className="text-button" onClick={()=>setMovies(ms=>ms.map(m=>m.id===active.id?{...m,rating:0}:m))}>Clear rating</button>}</fieldset><label className="movie-note-label">Your movie-night note<textarea aria-label={"Note for "+active.title} maxLength={500} placeholder="Who are you watching with? Any thoughts afterwards?" value={active.note} onChange={e=>setMovies(ms=>ms.map(m=>m.id===active.id?{...m,note:e.target.value}:m))}/></label><button className="btn" onClick={()=>setMovies(ms=>ms.map(m=>m.id===active.id?{...m,watched:!m.watched}:m))}>{active.watched?"↶ Back to watchlist":"✓ Mark as watched"}</button><button className="btn secondary remove-cassette" onClick={()=>{setPendingRemoval(active);removeDialog.current?.showModal();}}>Remove cassette</button><button className="text-button close-film" onClick={()=>setSelected(null)}>Put back on shelf</button></div></article>:<div className="movie-invitation"><span>🎟</span><div><h2>Your next favourite is waiting.</h2><p>Pull a film off the shelf or let a little luck choose tonight’s story.</p></div></div>}
 <footer className="movie-footer"><span>✧ A PERSONAL COLLECTION, NOT A STREAMING SERVICE</span><span>Saved in this browser · Sample titles to get you started</span></footer>
 <dialog ref={removeDialog} className="movie-dialog" aria-labelledby="remove-movie-title" onCancel={()=>setPendingRemoval(null)}><h2 id="remove-movie-title">Remove this cassette?</h2><p>{pendingRemoval?.title} will be removed with its notes and rating. You can undo this while this section is open.</p><div className="movie-actions"><button className="btn secondary" autoFocus onClick={()=>{removeDialog.current?.close();setPendingRemoval(null);}}>Keep cassette</button><button className="btn" onClick={removeMovie}>Remove cassette</button></div></dialog>
 <dialog ref={dialog} className="movie-dialog"><form onSubmit={add}><div className="section-head"><h2>Make room for another story.</h2><button type="button" className="text-button" aria-label="Close add movie" onClick={()=>dialog.current?.close()}>✕</button></div><label>Movie title<input ref={input} name="title" required maxLength={100} placeholder="The one you keep meaning to watch"/></label><label>Genre<select name="genre">{genres.filter(g=>g!=="All").map(g=><option key={g}>{g}</option>)}</select></label><label>Label colour<input name="color" type="color" defaultValue="#718566"/></label><label>A little note<textarea name="note" maxLength={500} placeholder="Why is this one on your list?"/></label><button className="btn" type="submit">Add to my shelf ↗</button></form></dialog>
 </section>;
}
