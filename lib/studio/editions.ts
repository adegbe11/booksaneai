import type {ThemeDef,FontId} from './themes';

const fonts = {
  g:'eb-garamond', b:'libre-baskerville', c:'crimson-pro', l:'lora', s:'source-serif-4',
  m:'merriweather', a:'alegreya', p:'spectral', d:'cormorant-garamond', i:'inter',
  f:'playfair-display', z:'cinzel', j:'josefin-sans', t:'montserrat', r:'raleway',
  o:'oswald', v:'great-vibes',
} satisfies Record<string,FontId>;
type Face = keyof typeof fonts;
type Opening = Pick<ThemeDef,'label'|'align'|'case'|'dropCap'|'firstLine'|'sceneBreak'|'ornament'|'paragraph'>;
function opening(label:Opening['label'],align:Opening['align'],caps:Opening['case'],dropCap:Opening['dropCap'],firstLine:Opening['firstLine'],sceneBreak:Opening['sceneBreak'],ornament:Opening['ornament'],paragraph:Opening['paragraph']='indent'):Opening{
  return {label,align,case:caps,dropCap,firstLine,sceneBreak,ornament,paragraph};
}
const compositions = {
  folio:opening('roman','center','small-caps','plain','small-caps','flourish','double-rule'),
  lyric:opening('none','center','normal','raised','none','dots','flourish'),
  garden:opening('chapter-word','center','normal','plain','none','diamond','diamond'),
  cameo:opening('word','center','upper','none','small-caps','asterisks','short-rule'),
  atlas:opening('number','left','normal','raised','none','diamond','none'),
  column:opening('chapter-number','left','normal','none','small-caps','rule','rule'),
  ledger:opening('number','left','upper','none','none','rule','none','block'),
  studio:opening('none','left','normal','none','none','space','short-rule','block'),
  eclipse:opening('roman','center','upper','none','upper','diamond','none'),
  verse:opening('none','left','normal','none','none','space','none','block'),
  prism:opening('chapter-number','center','upper','raised','none','dots','double-rule'),
  calm:opening('chapter-number','left','normal','none','none','space','none','block'),
  seal:opening('word','center','normal','plain','none','flourish','none'),
  brief:opening('chapter-word','left','small-caps','none','none','dots','short-rule','block'),
};
type Entry = [string,Face,Face,number,keyof typeof compositions,'italic'?];
function collection(genre:string,entries:Entry[]):ThemeDef[]{
  return entries.map(([name,body,heading,headingSize,composition,headingStyle])=>({
    id:name.toLowerCase().replaceAll(' ','-'),name,genre,headingSize,headingStyle,composition,
    body:fonts[body],heading:fonts[heading],...compositions[composition],
    description:name+' · '+genre,
  }));
}
export const editions = [
 ...collection('Literary fiction',[
  ['Aldine','g','d',28,'folio'],['Quarto','p','b',24,'column'],['Parchment','c','g',30,'seal','italic'],['Bell Tower','b','f',26,'cameo'],
  ['The Strand','s','j',25,'atlas'],['Portico','a','z',23,'folio'],['Indigo Ink','l','p',28,'garden','italic'],['Still Life','g','s',25,'verse'],
 ]),
 ...collection('Romance',[
  ['Silk Ribbon','c','v',36,'lyric'],['Honeysuckle','g','f',28,'garden','italic'],['Camellia','l','d',32,'seal','italic'],['First Kiss','a','j',26,'cameo'],
  ['Rosewater','b','v',35,'garden'],['September','p','l',26,'lyric','italic'],['Lacework','c','z',22,'folio'],['Afterglow','s','f',28,'seal'],
 ]),
 ...collection('Fantasy',[
  ['High Citadel','a','z',26,'eclipse'],['Winter Crown','p','d',30,'folio'],['Dragon Gate','c','o',25,'prism'],['Moonwell','g','v',35,'seal'],
  ['Foxglove','l','a',30,'garden'],['Sunstone','s','z',24,'cameo'],['Wildwood','a','f',27,'atlas'],['Starfall','b','d',28,'eclipse'],
 ]),
 ...collection('Crime and suspense',[
  ['Dead Reckoning','s','o',28,'ledger'],['Alibi','p','t',23,'eclipse'],['Blind Corner','c','i',26,'column'],['Redacted','m','o',26,'atlas'],
  ['Night Watch','b','j',25,'prism'],['Cold Case','l','r',26,'ledger'],['The Witness','g','b',22,'cameo'],['Undertow','p','f',26,'column'],
 ]),
 ...collection('Memoir and travel',[
  ['Postcard','a','l',26,'column','italic'],['Homeward','g','p',30,'garden'],['Longitude','s','j',25,'brief'],['Field Notes','l','i',24,'studio'],
  ['Salt Road','c','d',32,'atlas','italic'],['Keepsake','b','g',30,'seal'],['Open Water','p','r',28,'studio'],['Family Album','l','f',26,'folio'],
 ]),
 ...collection('Business and ideas',[
  ['Blueprint','i','o',27,'ledger'],['The Brief','s','t',24,'studio'],['North Star','m','j',26,'column'],['First Principles','b','i',24,'brief'],
  ['Framework','i','s',26,'calm'],['Momentum','l','t',24,'ledger'],['Strategy','p','r',25,'atlas'],['Studio Notes','s','i',26,'column'],
 ]),
 ...collection('Poetry and essays',[
  ['Line Break','g','d',28,'verse','italic'],['Sonnet','p','g',27,'lyric'],['Haiku','s','j',22,'verse'],['Elegy','c','p',26,'verse','italic'],
  ['White Space','l','r',24,'verse'],['Cadence','a','d',29,'lyric'],['Marginalia','b','s',23,'column','italic'],['Paper Lantern','g','z',21,'cameo'],
 ]),
 ...collection('Spirituality',[
  ['Sanctuary','b','z',22,'garden'],['Grace','l','v',34,'lyric'],['Vespers','g','d',30,'seal'],['Pilgrim','p','g',26,'folio'],
  ['Quiet Hour','s','l',25,'calm'],['Psalm','c','z',24,'seal'],['Olive Branch','a','p',26,'garden','italic'],['Morning Light','m','r',24,'brief'],
 ]),
 ...collection('Science fiction',[
  ['Orbital','s','r',25,'prism'],['Signal','i','j',26,'ledger'],['Deep Space','c','t',23,'eclipse'],['Vector','p','i',24,'studio'],
  ['First Contact','l','j',26,'prism'],['Red Shift','m','o',25,'eclipse'],['Horizon','s','t',24,'atlas'],['Light Year','g','r',24,'cameo'],
 ]),
 ...collection('Young readers',[
  ['Treasure Map','a','f',28,'garden'],['Paper Kite','l','j',27,'seal'],['Storytime','m','a',30,'calm'],['Firefly','c','l',28,'lyric'],
  ['Little Comet','s','j',27,'garden'],['Treehouse','l','t',24,'calm'],['Daydream','a','d',32,'atlas'],['Adventure Club','m','t',23,'prism'],
 ]),
 ...collection('Easy reading',[
  ['Clear View','i','i',24,'calm'],['Wide Meadow','s','s',26,'calm'],
 ]),
];
export function openingCss(kind?:string){
  switch(kind){
    case 'ledger':return 'border-left:.22em solid currentColor;padding-left:1em';
    case 'prism':return 'border-top:3px double currentColor;padding-top:1.1em';
    case 'brief':return 'border-top:1px solid currentColor;padding-top:1em';
    case 'column':return 'padding-right:7%';
    case 'atlas':return 'padding-left:6%;border-left:1px solid currentColor';
    case 'eclipse':return 'border-block:1px solid currentColor;padding:1.4em 0';
    case 'verse':return 'padding-left:10%;font-style:italic';
    case 'seal':return 'padding:1em 4%;border:1px solid currentColor';
    default:return '';
  }
}
export function vignette(kind?:string){
  const line=kind==='garden'?'M2 14 Q32 17 50 8 Q68 17 98 14 M26 14 Q15 15 13 6 Q23 6 26 14 M74 14 Q85 15 87 6 Q77 6 74 14 M50 9 Q44 5 50 1 Q56 5 50 9 M46 10 Q37 10 36 4 Q43 3 46 10 M54 10 Q63 10 64 4 Q57 3 54 10':
  kind==='folio'?'M1 8H40L50 2L60 8H99 M12 11H40L50 17L60 11H88 M46 9L50 6L54 9L50 12Z':
  kind==='lyric'?'M2 11C35 -10 40 27 53 13S28 3 51 9S72 22 98 7 M16 12Q23 3 35 12 M65 9Q76 18 84 8':
  kind==='cameo'?'M5 10H40 M60 10H95 M50 1Q50 10 40 10Q50 10 50 19Q50 10 60 10Q50 10 50 1Z':'';
  return line?'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><path stroke="#262321" fill="none" d="'+line+'"/></svg>')+'")':'';
}

// Chapter engravings use a single ink so they also work on monochrome stock.
export function engraving(t:ThemeDef){
  const star=(x:number,y:number,r:number)=>`<path fill="currentColor" d="M${x} ${y-r}q0 ${r} ${r} ${r}q-${r} 0 -${r} ${r}q0 -${r} -${r} -${r}q${r} 0 ${r} -${r}"/>`;
  const sky=star(68,16,5)+star(109,7,3)+star(158,17,4)+star(138,22,2);
  const woods=Array.from({length:24},(_,i)=>{
    const x=3+i*8.4,h=5+(i*19%14)+Math.abs(i-12)*.55;
    return `<path fill="currentColor" transform="translate(${x} 54) scale(1 ${h/20})" d="M0 -20l-3 9h1.7L-4 -6h2L-5 0H5L2 -6H4L1.3 -11H3Z"/>`
  }).join('');
  const drawings={
    mountains:`<circle cx="112" cy="24" r="13"/><path d="M2 50L43 25L60 35L87 10L119 39L147 22L198 51M55 39L87 10L79 25L88 20L98 32L95 23M132 37L147 22L143 32L149 28L159 38"/>`+woods,
    constellation:sky+'<circle cx="105" cy="31" r="19"/><ellipse cx="105" cy="31" rx="53" ry="7" transform="rotate(-16 105 31)"/><path d="M2 31H45M165 31H198"/>'+star(46,45,4)+star(136,44,5),
    moon:sky+'<path d="M109 6a20 20 0 1 0 13 29Q94 39 109 6Z" fill="currentColor"/>'+woods,
    sea:'<path d="M77 36a23 23 0 0 1 46 0M16 36H184M65 19q8 -3 13 4q2 -8 12 -9M121 11q5 -2 9 2q2 -5 8 -6"/>'+[0,1,2].map(j=>`<path d="M${32+12*j} ${41+6*j}${'q6 -4 12 0t12 0'.repeat(6-j)}"/>`).join(''),
    kite:'<path d="M16 44C55 2 70 66 109 40Q119 33 122 23M96 16L120 3L144 12L122 35Z M120 3L122 35M96 16L144 12M92 46l-6 -4v8l12 -8v8Z"/>'+star(62,15,5)+star(166,33,6),
    bloom:Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 100 30)" d="M100 27Q85 8 100 4Q115 8 100 27Z"/>`).join('')+'<circle cx="100" cy="30" r="4"/><path d="M5 30H70M130 30H195M68 30Q42 29 38 14Q58 13 68 30M132 30Q158 29 162 14Q142 13 132 30M53 30Q39 46 24 43Q32 30 53 30M147 30Q161 46 176 43Q168 30 147 30"/>',
  };
  const sets:Record<keyof typeof drawings,string[]> = {
    mountains:['high-citadel','winter-crown','adventure-club','wildwood','pilgrim','salt-road'],
    moon:['moonwell','starfall','night-watch','firefly','vespers','gothic'],
    constellation:['orbital','deep-space','light-year','first-contact','little-comet','sci-fi'],
    sea:['open-water','postcard','longitude','homeward','undertow','morning-light'],
    kite:['paper-kite','treasure-map','storytime','childrens','daydream'],
    bloom:['camellia','rosewater','foxglove','olive-branch','family-album','romance'],
  };
  const key=(Object.keys(sets) as (keyof typeof sets)[]).find(k=>sets[k].includes(t.id));
  if(!key)return '';
  return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60" fill="none" stroke="#262321" color="#262321" stroke-width="1.5" stroke-linejoin="round">'+drawings[key]+'</svg>')+'")';
}
const originalGenres:Record<string,string>={
 literary:'Literary fiction',heritage:'Literary fiction',romance:'Romance',thriller:'Crime and suspense',fantasy:'Fantasy',mystery:'Crime and suspense',
 memoir:'Memoir and travel',devotional:'Spirituality',modern:'Literary fiction',editorial:'Poetry and essays',business:'Business and ideas','self-help':'Business and ideas',
 'young-adult':'Young readers','sci-fi':'Science fiction',gothic:'Crime and suspense',poetry:'Poetry and essays',academic:'Business and ideas',childrens:'Young readers',
};
export function collectionOf(t:ThemeDef){return originalGenres[t.id]||t.genre}
export const samples:Record<string,[string,string]>={
 'Literary fiction':['The Return','The morning light found its way through the open window. For the first time in years, the house was quiet.'],
 'Romance':['A Second Dance','He held out his hand. Three summers ago she would have taken it without thinking. Tonight she made him wait.'],
 'Fantasy':['The Last Gate','At sundown the stone lions opened their eyes. Beyond the gate, the first fires of winter burned blue.'],
 'Crime and suspense':['No Alibi','The clock in the hall had stopped at nine. In the photograph taken an hour later, its hands had moved.'],
 'Memoir and travel':['Going Home','I remember the road by its bends. Even with my eyes shut I knew when we were close to the river.'],
 'Business and ideas':['The First Sale','Our first customer asked a question we had missed. How much time would this save her on Monday morning?'],
 'Poetry and essays':['Low Tide','A silver thread of water\nslips between the stones.\nThe tide goes out\nand leaves the sky behind.'],
 'Spirituality':['Be Still','Before the day begins, take a moment to listen. Notice the quiet spaces between the sounds around you.'],
 'Science fiction':['First Light','The signal reached the station six minutes before sunrise. It came from a moon we had watched disappear.'],
 'Young readers':['The Red Kite','Milo ran down the hill. Up went his kite, higher than the trees, until a little cloud caught its tail.'],
 'Easy reading':['A New Day','The first bus arrived at eight. Anna took a seat by the window. She had a long way to go.'],
};
