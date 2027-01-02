type Bookmark = {
 mode?: 'write'|'design'|'cover'|'store'|'format'|'finish'
 section?:string
 cursor?:number
 top?:number
 view?:'spread'|'pages'|'ebook'
 turned?:number
}
const prefix='booksane:bookmark:'
export function recall(id:string):Bookmark{
 try{return JSON.parse(localStorage.getItem(prefix+id)||'{}')||{}}catch{return {}}
}
export function remember(id:string,patch:Bookmark){
 try{localStorage.setItem(prefix+id,JSON.stringify({...recall(id),...patch}))}catch{/* Storage may be disabled. */}
}
