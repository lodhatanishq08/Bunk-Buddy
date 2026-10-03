import stickers from './stickers.json' with { type: 'json' };
import legacyIds from './legacy-sticker-ids.json' with { type: 'json' };

export type PlacedSticker = { id: string; sticker: string; x: number; y: number; size: number; rotation: number };
export type ScrapPhoto = { id: string; src: string; caption: string };
export type ScrapEntry = { id: string; date: string; title: string; text: string; photos: ScrapPhoto[]; stickers: PlacedSticker[] };
export type ScrapbookData = {
  version: 1;
  profile: { name: string; birthday: string; phone: string; hobbies: string };
  dedication: string;
  frontStickers: PlacedSticker[];
  entries: ScrapEntry[];
};
export const blankBook = (): ScrapbookData => ({ version: 1, profile: { name: '', birthday: '', phone: '', hobbies: '' }, dedication: '', frontStickers: [], entries: [] });
export const localDate = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const newEntry = (): ScrapEntry => ({ id: crypto.randomUUID(), date: localDate(), title: '', text: '', photos: [], stickers: [] });
export function validateBackup(value: unknown): ScrapbookData {
  const data = value as ScrapbookData;
  const string = (v: unknown, limit = 20000) => typeof v === 'string' && v.length <= limit;
  const date = (v: unknown) => string(v,10) && (v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v as string));
  const currentIds = new Set(stickers.map(s=>s.id));
  const ids = new Set([...currentIds,...legacyIds]);
  const placements = (v: unknown) => Array.isArray(v) && v.length <= 100 && v.every(s => s && string(s.id,100) && ids.has(s.sticker) && Number.isFinite(s.x) && s.x >= 0 && s.x <= 100 && Number.isFinite(s.y) && s.y >= 0 && s.y <= 100 && Number.isFinite(s.size) && s.size >= 8 && s.size <= 40 && Number.isFinite(s.rotation) && Math.abs(s.rotation) <= 180) && new Set(v.map(s=>s.id)).size === v.length;
  if (!data || data.version !== 1 || !data.profile || !string(data.profile.name,100) || !date(data.profile.birthday) || !string(data.profile.phone,50) || !string(data.profile.hobbies,2000) || !string(data.dedication) || !placements(data.frontStickers) || !Array.isArray(data.entries) || data.entries.length > 500) throw new Error('This file is not a supported scrapbook backup.');
  for (const e of data.entries) {
    if (!e || !string(e.id,100) || !date(e.date) || !string(e.title,200) || !string(e.text) || !placements(e.stickers) || !Array.isArray(e.photos) || e.photos.length > 4 || !e.photos.every(p=>p && string(p.id,100) && string(p.caption,2000) && string(p.src,12000000) && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.src)) || new Set(e.photos.map(p=>p.id)).size !== e.photos.length) throw new Error('The backup contains an invalid page or picture.');
  }
  if(new Set(data.entries.map(e=>e.id)).size !== data.entries.length) throw new Error('The backup contains duplicate pages.');
  // Retire the old artwork without losing memories or invalidating their backups.
  return {...data,frontStickers:data.frontStickers.filter(s=>currentIds.has(s.sticker)),entries:data.entries.map(e=>({...e,stickers:e.stickers.filter(s=>currentIds.has(s.sticker))}))};
}

let connection: Promise<IDBDatabase> | undefined;
function database() {
  if (!connection) connection = new Promise<IDBDatabase>((resolve,reject)=>{
    const request = indexedDB.open('bunkbuddy-scrapbook',1);
    request.onupgradeneeded = () => request.result.createObjectStore('books');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { connection = undefined; reject(request.error); };
  });
  return connection;
}
export async function readBook(userId: string): Promise<ScrapbookData> {
  const db = await database();
  return new Promise((resolve,reject)=>{
    const request = db.transaction('books','readonly').objectStore('books').get(userId);
    request.onsuccess = () => { try { resolve(request.result ? validateBackup(request.result) : blankBook()); } catch(e) { reject(e); } };
    request.onerror = () => reject(request.error);
  });
}
export async function writeBook(book: ScrapbookData, userId: string) {
  const db = await database();
  return new Promise<void>((resolve,reject)=>{
    const tx = db.transaction('books','readwrite');
    tx.objectStore('books').put(book,userId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
