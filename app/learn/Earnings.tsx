'use client';
import {useState} from 'react';
import {paperback} from './royalty-math';
const usd=(n:number)=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
export default function Earnings(){
 const [values,set]=useState(['300','14.99','500','1000']);
 const [large,change]=useState(false);
 const [pages,price,cost,target]=values.map(Number);
 const {printing,rate,royalty}=paperback(pages,price,large);
 const valid=values.every(v=>/^\d+(\.\d{1,2})?$/.test(v)&&Number(v)<=1e8)&&Number.isInteger(pages)&&pages>=24&&pages<=828&&pages%2===0&&price>0;
 return <section className="worksheet" id="calculator"><h2>Estimate your royalties</h2>
 <small>Amazon.com · USD · black ink on white or cream paper</small>
 <label>Trim size<select value={large?'large':'regular'} onChange={e=>change(e.target.value==='large')}><option value="regular">Regular, including 6 × 9</option><option value="large">Large, including 8 × 10</option></select></label>
 {['Final pages, including blanks','Paperback list price ($)','Total project expenses ($)','Desired profit after expenses ($)'].map((l,i)=><label key={l}>{l}<input type="number" step={i?0.01:2} min={i?0:24} value={values[i]} onChange={e=>set(values.map((v,j)=>i===j?e.target.value:v))}/></label>)}
 <output aria-live="polite">{!valid?'Use an even page count from 24 to 828, a positive price and nonnegative dollar amounts with up to two decimals.':royalty<=0?'This price leaves no positive royalty. Try a higher list price.':<>Printing per copy · {usd(printing)}<br/>Royalty per sale · {usd(royalty)} at {rate}%<br/>Copies to break even · {Math.ceil(cost/royalty)}<br/>Copies for your goal · {Math.ceil((target+cost)/royalty)}</>}</output>
 <p><small>Estimate only. Confirm your trim, paper limits and minimum price in KDP. Totals use rounded royalties and assume all sales are at this price. Taxes, returns, paid ads per sale and Expanded Distribution are excluded.</small></p></section>
}
