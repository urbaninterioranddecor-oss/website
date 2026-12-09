'use client';
import {useEffect,useRef,useState} from 'react';
const items=[
 ['living','Living room','Original concept'],['living-ivory','Living room','Ivory finish'],['living-sage','Living room','Sage finish'],['living-charcoal','Living room','Charcoal finish'],
 ['kitchen','Kitchen','Original concept'],['kitchen-ivory','Kitchen','Ivory finish'],['kitchen-sage','Kitchen','Sage finish'],['kitchen-charcoal','Kitchen','Charcoal finish'],
 ['bedroom','Bedroom','Original concept'],['bedroom-ivory','Bedroom','Ivory finish'],['bedroom-sage','Bedroom','Sage finish'],['bedroom-charcoal','Bedroom','Charcoal finish'],
 ['vanity','Details','Vanity concept'],['wardrobe','Details','Bespoke wardrobe'],['lighting','Details','Ceiling & lighting'],['detail','Details','Material detail']
];
const categories=['All','Living room','Kitchen','Bedroom','Details'];
export default function Gallery(){
 const [category,setCategory]=useState('All'),[index,setIndex]=useState(-1);const dialog=useRef(null),trigger=useRef(null);
 const filtered=items.filter(x=>category==='All'||x[1]===category);const active=filtered[index];
 useEffect(()=>{const d=dialog.current;if(index>=0&&d&&!d.open)d.showModal();else if(index<0&&d?.open)d.close()},[index]);
 const close=()=>{setIndex(-1);trigger.current?.focus()};
 function move(n){setIndex(i=>(i+n+filtered.length)%filtered.length)}
 return <section id="gallery" className="media-gallery"><div className="gallery-intro"><div><span className="micro">URBAN / THE CONCEPT COLLECTION</span><h2>Details worth <em>discovering.</em></h2></div><p>Explore the original design visualizations in their full resolution. Every finish is an invitation to imagine your own space.</p></div><div className="gallery-tabs" role="group" aria-label="Filter concept gallery">{categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>{setCategory(c);setIndex(-1)}}>{c}</button>)}</div><div className="gallery-grid">{filtered.map((item,i)=><button className="gallery-tile" key={item[0]} onClick={e=>{trigger.current=e.currentTarget;setIndex(i)}}><img src={'/assets/'+item[0]+'.webp'} alt={item[1]+' – '+item[2]} loading="lazy"/><span><b>{item[1]}</b><small>{item[2]} ↗</small></span></button>)}</div><p className="gallery-note">Design visualizations and finish variations; not photographs of verified completed client projects.</p><dialog className="gallery-dialog" ref={dialog} onCancel={e=>{e.preventDefault();close()}} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}} onClick={e=>{if(e.target===dialog.current)close()}}>{active&&<><div className="gallery-dialog-bar"><span>{active[1]} / {active[2]} · {index+1} of {filtered.length}</span><button onClick={close} autoFocus>Close ×</button></div><img src={'/assets/'+active[0]+'.webp'} alt={active[1]+' – '+active[2]}/><div className="gallery-dialog-controls"><button onClick={()=>move(-1)}>← Previous</button><a href={'/assets/'+active[0]+'.webp'} target="_blank" rel="noopener noreferrer">Open original ↗</a><button onClick={()=>move(1)}>Next →</button></div></>}</dialog></section>
}
