export const shelves:Record<string,string[]>={
 romance:['Contemporary romance','Historical romance','Romantic comedy'],
 thriller:['Psychological thrillers','Crime thrillers','Suspense'],
 mystery:['Detective fiction','Cozy mysteries','Police procedurals'],
 fantasy:['Epic fantasy','Urban fantasy','Dark fantasy'],
 'sci-fi':['Space opera','Dystopian fiction','Science fiction'],
 gothic:['Gothic fiction','Supernatural horror','Ghost stories'],
 literary:['Literary fiction','Family life','Coming of age'],
 historical:['Historical fiction','Historical biographies','Historical sagas'],
 children:['Picture books','Early readers','Children’s adventure'],
 poetry:['Poetry collections','Inspirational poetry','Contemporary poetry'],
 memoir:['Personal memoirs','Travel memoirs','Family biographies'],
 devotional:['Devotionals','Prayer','Spiritual growth'],
 business:['Entrepreneurship','Management','Marketing'],
 'self-help':['Personal growth','Motivation','Time management']
};
export function royalty(price:number,cost:number,print:boolean){
 if(!Number.isFinite(price)||price<=0||!Number.isFinite(cost)||cost<0||(!print&&!cost))return [];
 const cents=Math.round(price*100);
 const fee=print?Math.round(cost*100):Math.max(1,Math.round(cost*15));
 const low=cost<3?99:cost<10?199:299;
 const options=print?[cents>=999?60:50]:[...(cents>=low&&cents<=20000?[35]:[]),...(cents>=299&&cents<=1299?[70]:[])];
 return options.map(rate=>{
   const deduction=print?fee:rate===70?fee:0;
   const value=Math.round((cents-(!print?deduction:0))*rate/100)-(print?deduction:0);
   return {rate,deduction:deduction/100,value:value/100};
 });
}
