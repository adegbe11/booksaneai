'use client';
import {useState} from 'react';
export default function Sales(){
 const [values,set]=useState(['1000','100','4','1']);
 const [goal,cost,payout,ads]=values.map(Number);
 const valid=values.every(v=>/^\d{1,8}(\.\d{1,2})?$/.test(v));
 const net=Math.round(payout*100)-Math.round(ads*100);
 const copies=Math.ceil((Math.round(goal*100)+Math.round(cost*100))/net);
 return <section className="worksheet" id="sales"><h2>How many copies would you need to sell?</h2>
 <small>Use one currency throughout. Enter zero for costs you don’t have.</small>
 {['Profit you want before tax','One-time costs','Amount you receive per sale after store fees','Advertising cost per sale'].map((l,i)=><label key={l}>{l}<input type="number" min="0" step="0.01" value={values[i]} onChange={e=>set(values.map((v,j)=>i===j?e.target.value:v))}/></label>)}
 <output aria-live="polite">{!valid?'Enter a nonnegative amount in each box, with up to two decimal places.':net<=0?'Each sale leaves nothing to put towards your goal. Check the payout and advertising cost.':copies.toLocaleString('en-US')+' paid '+(copies===1?'sale':'sales')+' needed at '+(net/100).toFixed(2)+' per copy.'}</output></section>
}
