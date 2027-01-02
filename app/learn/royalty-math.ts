export function paperback(pages:number,price:number,large:boolean){
 const printing=pages<=110?(large?2840:2300):1000+pages*(large?17:12);
 const cents=Math.round(price*100);
 const rate=cents>=999?60:50;
 const royalty=Math.round((cents*rate-printing*10)/100);
 return {printing:printing/1000,rate,royalty:royalty/100}
}
