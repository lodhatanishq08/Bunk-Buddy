import assert from 'node:assert/strict';
import test from 'node:test';
import { blankBook, newEntry, validateBackup } from './scrapbook.ts';

test('retiring old stickers preserves memories, captions, dates and new artwork',()=>{
  const book=blankBook();const entry=newEntry();entry.title='Keep this memory';entry.text='Keep this story';
  entry.photos=[{id:'p',src:'data:image/png;base64,aGVsbG8=',caption:'Keep this caption'}];
  entry.stickers=[{id:'old',sticker:'lotus-bloom-1',x:33,y:40,size:22,rotation:0},{id:'new',sticker:'v2-fairies-1',x:55,y:20,size:22,rotation:0}];
  book.entries=[entry];book.frontStickers=[entry.stickers[0]];
  const saved=validateBackup(book);
  assert.equal(saved.entries[0].title,entry.title);assert.deepEqual(saved.entries[0].photos,entry.photos);assert.equal(saved.entries[0].date,entry.date);
  assert.deepEqual(saved.entries[0].stickers,[entry.stickers[1]]);assert.deepEqual(saved.frontStickers,[]);
});

test('backup round trip keeps profile, pictures, captions, dates and sticker positions',()=>{
  const book=blankBook();
  book.profile.name='Sample Keeper';
  const entry=newEntry();
  entry.photos=[{id:'photo',src:'data:image/png;base64,aGVsbG8=',caption:'A day in the garden'}];
  entry.stickers=[{id:'placement',sticker:'v2-lotuses-1',x:33,y:40,size:22,rotation:-12}];
  book.entries=[entry];
  assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(book))),book);
});
test('invalid imports cannot replace the book with unsafe photo URLs or broken sticker coordinates',()=>{
  const book=blankBook();const entry=newEntry();book.entries=[entry];
  entry.photos=[{id:'photo',src:'https://example.com/private-photo',caption:''}];
  assert.throws(()=>validateBackup(book));
  entry.photos=[];entry.stickers=[{id:'s',sticker:'lotus-bloom-1',x:NaN,y:50,size:22,rotation:0}];
  assert.throws(()=>validateBackup(book));
  entry.stickers[0].x=50;entry.stickers[0].sticker='missing-asset';
  assert.throws(()=>validateBackup(book));
});
test('unsupported and malformed backups and duplicate pages are rejected',()=>{
  for(const invalid of [null,{}, {version:2}, {version:1,profile:{}}]) assert.throws(()=>validateBackup(invalid));
  const book=blankBook();const entry=newEntry();book.entries=[entry,entry];
  assert.throws(()=>validateBackup(book));
});
