'use client';
import {useState} from 'react';
const first=['Ellis','Nora','Drew','Sidney','Bea','Jules','Rae','Mina','Alex','Frankie','Theo','Jade','Rosa','Ivy','Lin','Ira'];
const last=['Cole','Marsh','Hale','Hart','Silva','Vega','Park','Day','Ford','Sato','Reed','Bell','King','Lane','Grant','Lake'];
const jobs=['A bookseller','A pilot','A midwife','A florist','A diver','A baker','A musician','A translator'];
const events=['inherits a locked room','receives a letter from the future','finds a second passport','loses a week of memories','rescues a lifelong enemy','recognises a voice from a dream'];
const limits=['before the tide turns','on the last night of summer','as the city loses power','on the morning of a trial','while travelling under a false name'];
const adjectives=['Paper','Last','Lost','Midnight','Quiet','Borrowed','Hidden','Glass','Winter','Vanishing'];
const nouns=['Harbour','Bridge','Letter','Orchard','Map','House','Passenger','Clock','River','Garden'];
function pick(a:string[]){return a[Math.floor(Math.random()*a.length)]}
function idea(slug:string){
 if(slug==='plot-generator')return pick(jobs)+' '+pick(events)+' '+pick(limits)+'.';
 if(slug==='book-title-generator')return 'The '+pick(adjectives)+' '+pick(nouns);
 return pick(first)+' '+pick(last)
}
function Calculator({schedule}:{schedule:boolean}){
 const labels=schedule?['Target words','Words written','Words per session','Sessions per week']:['Total words','Chapters'];
 const [values,set]=useState(schedule?['30000','0','1250','6']:['60000','24']);
 const [a,b,c,d]=values.map(Number);
 const sessions=Math.ceil(Math.max(0,a-b)/c);
 const valid=values.every((v,i)=>v!==''&&Number.isSafeInteger(+v)&&+v>=(schedule&&i===1?0:1))&&(schedule||b<=a);
 return <section className="worksheet"><h2>{schedule?'Writing time calculator':'Chapter length calculator'}</h2>
 {labels.map((l,i)=><label key={l}>{l}<input type="number" min={schedule&&i===1?0:1} value={values[i]} onChange={e=>set(values.map((v,j)=>j===i?e.target.value:v))}/></label>)}
 <output aria-live="polite">{!valid?'Check the counts and use whole numbers.':schedule?sessions===0?'Draft target reached.':sessions+' sessions · '+Math.ceil(sessions/d)+' weeks at this pace':Math.round(a/b).toLocaleString('en-US')+' words per chapter on average'}</output></section>
}
export default function Worksheet({slug,title,fields}:{slug:string;title:string;fields:string[]}){
 const [answers,set]=useState<string[]>(fields.map(()=>''));
 const [ideas,show]=useState<string[]>([]);
 function generate(){
 const list=new Set<string>();
 for(let i=0;i<60&&list.size<5;i++)list.add(idea(slug));
 show([...list])
 }
 function download(){
 const copy=[title,...fields.map((f,i)=>f+'\n'+(answers[i].trim()||'________________________')), ...ideas].join('\n\n');
 const url=URL.createObjectURL(new Blob([copy],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=slug+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 return <>
 {slug.endsWith('generator')&&<section className="worksheet"><button onClick={generate}>{ideas.length?'Try five more':'Generate five ideas'}</button><div aria-live="polite">{ideas.map(i=><p key={i}>{i}</p>)}</div></section>}
 {['chapter-length','writing-schedule'].includes(slug)&&<Calculator schedule={slug==='writing-schedule'}/>}
 <section className="worksheet"><h2>Your worksheet</h2><small>Download your notes before leaving. This page doesn’t save them.</small>
 {fields.map((f,i)=><label key={f}>{f}<textarea rows={2} value={answers[i]} onChange={e=>set(answers.map((v,j)=>i===j?e.target.value:v))}/></label>)}
 <button onClick={download}>Download worksheet (.txt)</button></section>
 </>
}
