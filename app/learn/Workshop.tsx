'use client';
import {useState} from 'react';
export function Royalties({pricing=false}:{pricing?:boolean}){
 const [values,set]=useState(pricing?['4.99','2']:['42','10000','25000']);
 const [a,b,c]=values.map(Number);
 const valid=values.every((v,i)=> (i&&!pricing?/^\d{1,10}$/:/^\d{1,8}(\.\d{1,2})?$/).test(v))&&b>0;
 const cents=Math.round(a*100),fee=Math.max(1,Math.round(b*15));
 const usd=(v:number)=>'$'+(Math.round(v)/100).toFixed(2);
 return <section className="worksheet"><h2>{pricing?'Compare the two options':'Check your own statement'}</h2>
 {(pricing?['Amazon.com price in US dollars','Delivered file size in MB']:['Page-read royalties in US dollars','Eligible pages that month','Pages to estimate']).map((l,i)=><label key={l}>{l}<input type="number" step={pricing||!i?'0.01':'1'} min="0" value={values[i]} onChange={e=>set(values.map((x,j)=>i===j?e.target.value:x))}/></label>)}
 <output aria-live="polite">{!valid?'Enter nonnegative numbers. The second value must be positive.':pricing?
 (a<2.99||a>12.99?'Use a price from $2.99 to $12.99 to compare both options.':<>35% option · {usd(cents*.35)}<br/>70% option · {fee>=cents?'No positive return at this delivery cost':usd((cents-fee)*.7)}<br/>Estimated delivery fee at 70% · {usd(fee)}</>):
 <>Historical rate · ${(a/b).toFixed(6)} per page<br/>At that rate · {usd(a*c*100/b)}</>}</output></section>
}
export function Dedication(){
 const [line,set]=useState('For Mum, who kept the light on until I got home.');
 return <><section className="worksheet"><label>Your dedication<textarea maxLength={400} rows={3} value={line} onChange={e=>set(e.target.value)}/></label><small>Copy your wording before leaving this page.</small></section>
 <div className="sampleLeaf" style={{whiteSpace:'pre-wrap'}}>{line}</div></>
}
export function Proof(){
 const tasks=['Confirm the edition and revision date','Compare the cover and spine with the approved artwork','Check the title page and author spelling','Follow three contents entries to their pages','Check a left and right page near the binding','Check photos and captions in daylight','Read the last page and record corrections'];
 const [done,set]=useState(tasks.map(()=>false));
 return <section className="worksheet"><h2>Check your printed copy</h2>{tasks.map((v,i)=><label key={v}><input style={{display:'inline',width:'auto',marginRight:10}} type="checkbox" checked={done[i]} onChange={()=>set(done.map((x,j)=>i===j?!x:x))}/>{v}</label>)}<p aria-live="polite">{done.filter(Boolean).length} of {tasks.length} checked</p><button onClick={()=>window.print()}>Print this guide</button></section>
}
export function Tracker(){
 const [daily,set]=useState(Array<string>(30).fill(''));
 let total=daily.reduce((s,x)=>s+Number(x),0);
 return <section className="worksheet tracker"><h2>30-day writing tracker</h2><small>Enter words written each day. Print to keep a copy before leaving.</small>
 <div>{daily.map((v,i)=><label key={i}>Day {i+1}<input type="text" inputMode="numeric" maxLength={6} value={v} onChange={e=>{const s=e.target.value;if(/^\d*$/.test(s))set(daily.map((x,j)=>j===i?s:x))}}/></label>)}</div>
 <p aria-live="polite">{total.toLocaleString('en-US')} written · {Math.max(30000-total,0).toLocaleString('en-US')} remaining</p>
 <button onClick={()=>window.print()}>Print tracker</button></section>
}
