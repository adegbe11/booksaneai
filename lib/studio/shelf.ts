export type ShelfInfo={archived?:boolean;finished?:boolean;trash?:boolean;collection?:string}
export function info(id:string):ShelfInfo{
 try{return JSON.parse(localStorage.getItem('bs:shelf:'+id)||'{}')||{}}catch{return {}}
}
export function updateShelf(id:string,patch:ShelfInfo){
 localStorage.setItem('bs:shelf:'+id,JSON.stringify({...info(id),...patch}))
}
