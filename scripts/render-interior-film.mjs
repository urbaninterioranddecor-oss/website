import {mkdirSync,existsSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import ffmpeg from '@ffmpeg-installer/ffmpeg';
const out=resolve('public/media/urban-interior-film.mp4');
const shots=[
 ['living','iw/2-iw/zoom/2','ih/2-ih/zoom/2'],
 ['lighting','iw*0.55-iw/zoom/2','ih*0.42-ih/zoom/2'],
 ['kitchen','iw*0.48-iw/zoom/2','ih/2-ih/zoom/2'],
 ['bedroom','iw/2-iw/zoom/2','ih*0.52-ih/zoom/2'],
 ['wardrobe','iw*0.52-iw/zoom/2','ih/2-ih/zoom/2'],
 ['vanity','iw/2-iw/zoom/2','ih/2-ih/zoom/2']
];
const temp=mkdtempSync(join(tmpdir(),'urban-film-'));
const run=args=>{const r=spawnSync(ffmpeg.path,['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});if(r.error||r.status!==0)throw r.error||new Error('FFmpeg exited '+r.status)};
try{
 mkdirSync(resolve('public/media'),{recursive:true});
 const clips=[];
 for(let i=0;i<shots.length;i++){
  const [id,x,y]=shots[i],src=resolve('public/assets/'+id+'.webp'),dst=join(temp,'shot'+i+'.mp4');
  if(!existsSync(src))throw new Error('Missing design asset: '+src);
  const zoom=i%2===0?'1.03+0.11*on/119':'1.14-0.11*on/119';
  const filter="scale=1600:2000:force_original_aspect_ratio=increase,crop=1600:2000,setsar=1,zoompan=z='"+zoom+"':x='"+x+"':y='"+y+"':d=120:s=720x900:fps=24,fade=t=in:st=0:d=0.5,fade=t=out:st=4.5:d=0.5,format=yuv420p";
  run(['-threads','2','-i',src,'-vf',filter,'-an','-t','5','-c:v','libx264','-preset','fast','-crf','22','-threads','2','-movflags','+faststart',dst]);clips.push(dst);
 }
 const list=join(temp,'concat.txt');writeFileSync(list,clips.map(p=>"file '"+p+"'").join('\n')+'\n');
 run(['-f','concat','-safe','0','-i',list,'-c','copy','-movflags','+faststart',out]);
 console.log('Urban interior film created: 30 seconds, 720×900, silent H.264.');
}finally{rmSync(temp,{recursive:true,force:true})}
