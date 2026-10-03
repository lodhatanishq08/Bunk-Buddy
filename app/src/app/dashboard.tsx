"use client";

import { FormEvent, useEffect, useState } from "react";
import Movies from "./movies";
import Journal from "./journal";
import Scrapbook from "./scrapbook";
import Link from "next/link";
import { userStorageKey } from "@/lib/user-storage";
import AccountSession from "./account-session";
import LegacyImport from "./legacy-import";
import { type PlannerTask, type TaskPriority } from "@/lib/types";

type Tab = "Scrapbook" | "Journal" | "Movies" | "Home" | "Tasks";
type StoredState = { tasks: PlannerTask[]; reflection: string };


export default function Dashboard({userId, username, isOwner}: {userId:string; username:string; isOwner:boolean}) {
  const storageKey = userStorageKey(userId, "tasks");
  const [tab, setTab] = useState<Tab>("Home");
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [reflection, setReflection] = useState("");
  const [newTask, setNewTask] = useState({ title: "", note: "", priority: "Medium" as TaskPriority, dueDate: "" });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    setLoaded(true);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as StoredState;
      if (Array.isArray(parsed.tasks)) {
        // Browser storage is only available after hydration; keep the first render consistent with SSR.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTasks(parsed.tasks);
        setReflection(parsed.reflection ?? "");
      }
    } catch { window.localStorage.removeItem(storageKey); }
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(storageKey, JSON.stringify({ tasks, reflection } satisfies StoredState));
  }, [tasks, reflection, loaded, storageKey]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTask.title.trim()) return;
    setTasks((items) => [{ id: crypto.randomUUID(), ...newTask, title: newTask.title.trim(), note: newTask.note.trim(), completed: false }, ...items]);
    setNewTask({ title: "", note: "", priority: "Medium", dueDate: "" });
  }

  function tasksPanel() {
    return <section>
      <div className="card"><div className="section-head"><div><h2>Today’s tasks</h2><p className="muted" style={{ marginTop: 4, fontSize: ".86rem" }}>Keep the next important thing visible.</p></div><span className="badge">{tasks.filter((task) => !task.completed).length} open</span></div>
        <form className="task-form" onSubmit={addTask}><div className="field"><label>Task</label><input required value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="What needs doing?" /></div><div className="field"><label>Note</label><input value={newTask.note} onChange={(e) => setNewTask({ ...newTask, note: e.target.value })} placeholder="Optional detail" /></div><div className="field"><label>Priority</label><select value={newTask.priority} onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as TaskPriority })}><option>Low</option><option>Medium</option><option>High</option></select></div><div className="field"><label>Due date</label><input type="date" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} /></div><button className="btn" type="submit">Add task</button></form>
        <div className="task-list">{tasks.length === 0 ? <p className="empty">No tasks yet.</p> : tasks.map((task) => <div className={`task ${task.completed ? "done" : ""}`} key={task.id}><input type="checkbox" checked={task.completed} onChange={() => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item))} aria-label={`Complete ${task.title}`} /><div><div className="task-title">{task.title}</div>{task.note && <div className="task-note">{task.note}</div>}{task.dueDate && <div className="task-note">Due {task.dueDate}</div>}</div><div className={`priority ${task.priority}`}>{task.priority}</div></div>)}</div>
      </div>

    </section>;
  }

  return <div className={"app-frame " + (tab === "Scrapbook" ? "scrapbook-workspace" : "field-workspace")}><AccountSession userId={userId} /><aside className="sidebar"><div className="brand"><span className="brand-mark">b.</span>bunkbuddy</div><p className="nav-caption">YOUR DAILY SPACE</p><nav aria-label="Main navigation">{(["Home", "Tasks", "Journal", "Movies", "Scrapbook"] as Tab[]).map((item, index) => <button key={item} className={tab === item ? "nav-item selected" : "nav-item"} aria-current={tab === item ? "page" : undefined} onClick={() => setTab(item)}><span>{["⌂", "✓", "✎", "▰", "▧"][index]}</span>{item}</button>)}</nav><div className="sidebar-bottom">● {username}<p>Your pace. Your progress.</p>{isOwner && <Link className="account-link" href="/admin">Invite a friend ↗</Link>}<form action="/api/auth/logout" method="post"><input type="hidden" name="action" value="logout" /><button className="logout">Sign out ↗</button></form></div></aside><main className="shell">
    <header className="topbar"><span className="breadcrumb">Workspace / {tab}</span><span className="avatar" title={username}>{username.slice(0,2).toUpperCase()}</span></header>
    {tab !== "Movies" && tab !== "Journal" && tab !== "Scrapbook" && <div className="hero"><div><p className="eyebrow">A LITTLE MORE INTENTION, EVERY DAY</p><h1>{tab === "Home" ? "Your day. On your terms." : "Make your next move."}</h1><p className="sub">{tab === "Home" ? "Clear your head. Pick a priority. Make today yours." : "Everything you need, right where you need it."}</p></div></div>}
    {tab === "Movies" && <Movies userId={userId} />}
    {tab === "Scrapbook" && <Scrapbook userId={userId} />}
    {tab === "Journal" && loaded && <Journal userId={userId} legacyReflection={reflection} />}
    {tab === "Home" && <>{isOwner && <><Link className="mobile-owner-link" href="/admin">Invite a friend ↗</Link><LegacyImport userId={userId} /></>}<section className="home-feature"><div className="feature-copy"><span className="pill">MAKE ROOM FOR WHAT MATTERS</span><h2>Stay focused.<br /><em>Live beyond the list.</em></h2><p>A place for your plans, thoughts, and films. Put your time into what matters.</p><button className="btn" onClick={() => setTab("Tasks")}>Plan my day ↗</button></div><div className="desk-scene" aria-hidden="true"><div className="notebook"><span>THE DAILY<br />EDIT.</span><small>ONE DAY AT A TIME</small></div><div className="pencil" /><div className="coffee"><div /></div><div className="paper-note">a little focus.<br />a little freedom.</div></div></section>
    <section className="home-metrics"><button onClick={() => setTab("Tasks")}><small>ON YOUR LIST</small><strong>{tasks.filter(t => !t.completed).length} <span>↗</span></strong><p>Open tasks. A clear next step.</p></button><button onClick={() => setTab("Journal")}><small>FIELD NOTES</small><strong>Clear your head <span>↗</span></strong><p>A quiet page for your thoughts.</p></button><button onClick={() => setTab("Movies")}><small>AFTER HOURS</small><strong>Press play <span>↗</span></strong><p>Your films, ratings, and watchlist.</p></button></section>
    <section className="grid-two home-bottom"><article className="card"><div className="section-head"><h2>Next up</h2><button className="text-button" onClick={() => setTab("Tasks")}>View all ↗</button></div>{tasks.filter(t => !t.completed).length === 0 ? <p className="empty">All caught up. Enjoy the breathing room.</p> : tasks.filter(t => !t.completed).slice(0,3).map(task => <label className="home-task" key={task.id}><input type="checkbox" checked={task.completed} onChange={() => setTasks(items => items.map(t => t.id === task.id ? {...t, completed:true} : t))} /><span>{task.title}<small>{task.note || "One step closer."}</small></span><span className={"priority " + task.priority}>{task.priority}</span></label>)}</article><article className="reflection-teaser"><span className="eyebrow">A MOMENT FOR YOU</span><h2>Pause.<br />Take stock.</h2><p>A thought, a small win, something you learned. It all belongs here.</p><button className="text-button" onClick={() => setTab("Journal")}>Write a reflection ↗</button></article></section></>}
    {tab === "Tasks" && tasksPanel()}
  </main></div>;
}
