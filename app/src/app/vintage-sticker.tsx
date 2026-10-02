import type { CSSProperties } from 'react';
import library from '@/lib/stickers.json';

type Sticker = (typeof library)[number];
export default function VintageSticker({ asset, className='', style, label }: { asset:Sticker; className?:string; style?:CSSProperties; label?:string }) {
  return <span role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true} className={'vintage-sticker '+className} style={{backgroundImage:`url("${asset.src}")`,backgroundSize:'single' in asset?'contain':undefined,backgroundPosition:'single' in asset?'center':`${asset.column/3*100}% ${asset.row/4*100}%`,...style}}/>;
}
