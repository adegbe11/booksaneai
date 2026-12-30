import app from './.open-next/worker.js';
export * from './.open-next/worker.js';
export {BookRoom} from './cloud.mjs';
import {route} from './cloud.mjs';
export default {...app,fetch(req,env,ctx){
 return new URL(req.url).pathname==='/api/room'?route(req,env):app.fetch(req,env,ctx);
}};
