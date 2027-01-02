import type {StudioProject} from './model';
type Design=StudioProject['design'];
export const scenes={forest:'Moonlit pines',mountains:'Alpine dawn',tide:'Ocean tide',botanical:'Botanical',orbit:'Celestial',deco:'Art deco',custom:'My artwork',none:'Plain paper'};
export type Scene=keyof typeof scenes;
export type Scope='openings'|'chapters'|'all';
export type Frame='none'|'hairline'|'double'|'corners';
const preset:Record<string,Scene>={
 'high-citadel':'mountains','winter-crown':'mountains',fantasy:'forest',gothic:'forest','moonwell':'forest','night-watch':'forest','wildwood':'forest',
 'open-water':'tide','salt-road':'tide',postcard:'tide',homeward:'tide',
 'rosewater':'botanical','camellia':'botanical','honeysuckle':'botanical','foxglove':'botanical','olive-branch':'botanical',
 'orbital':'orbit','deep-space':'orbit','light-year':'orbit','starfall':'orbit','little-comet':'orbit',
 'heritage':'deco','bell-tower':'deco','portico':'deco','lacework':'deco'
};
export function paperFor(design:Pick<Design,'theme'|'paperArt'>):Scene{return design.paperArt??preset[design.theme]??'none'}
function landscape(forest:boolean){
 const ridges=[0,1,2].map(n=>{
 const points=Array.from({length:42},(_,i)=>i*15+','+(725+n*38+46*Math.sin(i*.155-1.6)+19*Math.sin(i*.52+n*4)+7*Math.cos(i*3))).join(' ');
 return '<polygon fill-opacity="'+(.11+n*.09)+'" points="0,900 '+points+' 615,900"/>';
 }).join('');
 const trees=Array.from({length:78},(_,i)=>{
 const h=12+Math.abs(i-39)*1.6+Math.sin(79*i)*17;
 return `<path opacity=".34" transform="translate(${i*8} ${840+38*Math.cos((i-39)/13)}) scale(${h/100})" d="M0 -100L-11 -61H-6L-16 -40H-9L-22 -13H-3V0H3V-13H22L9 -40H16L6 -61H11Z"/>`
 }).join('');
 return '<circle opacity=".13" cx="392" cy="694" r="52"/>'+ridges+(forest?trees:'');
}
function leaves(){
 const sprig=Array.from({length:10},(_,i)=>`<g transform="translate(${i*16} ${(10-i)**2*1.1}) rotate(${-53+i*6})"><path d="M0 0Q-25 -10 -32 -41Q-4 -36 0 0M0 0Q13 23 30 24Q22 1 0 0" opacity=".19"/><path d="M-25 -34L0 0L25 20" fill="none" stroke="#fff" stroke-width="1"/></g>`).join('');
 return '<g transform="translate(18 38)"><path d="M0 110Q80 0 165 0" stroke="#444" fill="none"/>'+sprig+'</g>';
}
function drawing(scene:Scene){
 switch(scene){
 case 'forest':case 'mountains':return landscape(scene==='forest');
 case 'tide':return Array.from({length:34},(_,i)=>`<path fill="none" stroke="#333" stroke-width="1.4" d="M0 ${660+i*7}C175 ${895+i*2} 390 ${585+i*11} 600 ${750+i*4}"/>`).join('');
 case 'botanical':return leaves()+'<g transform="translate(600 900) rotate(180)">'+leaves()+'</g>';
 case 'orbit':return '<g stroke="#222" fill="none"><circle cx="447" cy="96" r="60"/>'+[0,1,2,3].map(i=>`<ellipse cx="447" cy="96" rx="${148+i*17}" ry="${25+i*6}" transform="rotate(-21 447 96)"/>`).join('')+'</g>'+Array.from({length:50},(_,i)=>`<circle cx="${i*73%599}" cy="${(i*i*31)%176}" r="${i%3+1}"/>`).join('');
 case 'deco':return [0,1,2,3].map(i=>`<g transform="translate(${i%2*600} ${i>1?900:0}) scale(${i%2?-1:1} ${i>1?-1:1})" stroke="#111" stroke-width="2" fill="none"><path d="M16 172V47H47V16H172M26 146V26H146M14 14L67 67M15 68L68 15"/></g>`).join('');
 default:return '';
 }
}
export function artUrl(scene:Scene,custom?:string){
 if(scene==='custom')return custom&&/^data:image\/(?:png|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(custom)?custom:'';
 if(scene==='none')return '';
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" preserveAspectRatio="none"><defs><radialGradient id="wash" cx="50%" cy="50%" r="65%"><stop offset="0" stop-color="#111"/><stop offset=".69" stop-color="#444"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="paper"><rect width="600" height="900" fill="url(#wash)"/></mask></defs><g mask="url(#paper)">'+drawing(scene)+'</g></svg>');
}
export function paperCss(d:Design,sketch=false){
 const scene=paperFor(d),url=artUrl(scene,d.paperImage);
 const scope=d.paperScope||'openings',frame=d.paperFrame||'none';
 if(!url&&frame==='none')return '';
 const page=sketch?'.spread .page':'.pagedjs_pagebox';
 const match=scope==='all'?'':scope==='chapters'?':has(.chapter)':':has(.chapter .section-head)';
 const selector=page+match;
 const opacity=Math.min(.65,Math.max(.03,(d.paperStrength??(scene==='custom'?10:32))/100));
 const border=frame==='double'?'3px double #887858':frame==='hairline'?'1px solid #96876c':'none';
 const corners=frame==='corners'?'background:linear-gradient(#75664b,#75664b) left top/24px 1px,linear-gradient(#75664b,#75664b) left top/1px 24px,linear-gradient(#75664b,#75664b) right top/24px 1px,linear-gradient(#75664b,#75664b) right top/1px 24px,linear-gradient(#75664b,#75664b) left bottom/24px 1px,linear-gradient(#75664b,#75664b) left bottom/1px 24px,linear-gradient(#75664b,#75664b) right bottom/24px 1px,linear-gradient(#75664b,#75664b) right bottom/1px 24px;background-repeat:no-repeat;':'';
 return (url?`${selector}::before{content:"";position:absolute;inset:.26in;background:url("${url}") center/${scene==='custom'?'cover':'100% 100%'} no-repeat;opacity:${opacity};pointer-events:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}`:'')+
 (frame==='none'?'':`${selector}::after{content:"";position:absolute;inset:.27in;border:${border};${corners}pointer-events:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}`);
}


