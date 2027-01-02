import {THEMES,FONTS} from '@/lib/studio/themes';
export const sizes=[[5,8],[5.06,7.81],[5.25,8],[5.5,8.5],[6,9],[6.14,9.21],[6.69,9.61],[7,10],[7.44,9.69],[7.5,9.25],[8,10],[8.25,8.25],[8.5,8.5],[8.5,11]];
export const counts=[24,32,40,48,60,64,72,80,96,100,110,120,128,144,150,160,180,200,220,240,250,280,300,320,350,400,450,500];
export const num=(x:number)=>Number(x.toFixed(6));
export const wraps=sizes.flatMap(([w,h])=>counts.map(n=>{
 const slug=(w+'x'+h).replaceAll('.','-')+'-'+n+'-pages';
 const spine=num(n*.002252),width=num(w*2+spine+.25),height=num(h+.25);
 const gutter=n<=150?.375:n<=300?.5:.625;
 const title=w+' × '+h+' paperback cover template for '+n+' pages';
 const description='Download a '+width+' × '+height+' inch SVG layout for a '+n+'-page KDP paperback on white paper with black ink. Spine width is '+spine+' inches.';
 return {slug,w,h,n,spine,width,height,gutter,title,description}
}));
export type Wrap=typeof wraps[number];
export function drawing({width,height,w,h,spine,n}:Wrap){
 const x=w+.125,y=height/2;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}in" height="${height}in" viewBox="0 0 ${width} ${height}">
 <title>${w} × ${h} inches • ${n} pages • black ink on white • remove guides before printing</title>
 <path fill="#f3c7b5" fill-rule="evenodd" d="M0 0H${width}V${height}H0Z M.125 .125h${num(2*w+spine)}v${h}H.125Z"/>
 <rect x="${x}" y=".125" width="${spine}" height="${h}" fill="#b3d9cc"/>
 <g stroke="#156452" stroke-width=".012" fill="none">
 <rect x=".125" y=".125" width="${num(w*2+spine)}" height="${h}"/>
 <path d="M${x} 0v${height}M${num(x+spine)} 0v${height}"/>
 </g><g fill="#163a34" font-family="Georgia, serif" font-size=".39" text-anchor="middle">
 <text x="${.125+w/2}" y="${y}">Back</text><text x="${width-.125-w/2}" y="${y}">Front</text>
 <text font-size=".2" x="${.125+w/2}" y="${y+.45}">${n} pages · ${spine} in spine</text>
 <text font-size=".2" x="${width-.125-w/2}" y="${y+.45}">${w} × ${h} in</text></g></svg>`
}
export const styles=THEMES.map(t=>({...t,slug:t.id,title:t.name+' book template for '+t.genre.toLowerCase(),summary:'Preview '+t.name+' with '+FONTS[t.body].label+' body text and '+FONTS[t.heading].label+' headings. Compare its chapter opening with other BookSane styles.'}));
