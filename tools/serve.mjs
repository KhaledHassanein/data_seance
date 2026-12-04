/** Serves the packaged static build on loopback only, with no npm dependencies or uploads. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
const root = fileURLToPath(new URL('../dist/',import.meta.url));
const port = 4173;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json'};
const server=createServer(async(request,response)=>{
 if(request.method!=='GET'&&request.method!=='HEAD'){response.writeHead(405);response.end();return;}
 try {
  const url=new URL(request.url,'http://127.0.0.1');
  const relative=decodeURIComponent(url.pathname)==='/'?'index.html':decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const target=resolve(root,relative);
  if(!target.startsWith(root.endsWith(sep)?root:root+sep)){response.writeHead(403);response.end();return;}
  const body=await readFile(target);
  response.writeHead(200,{'Content-Type':mime[extname(target)]??'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
  response.end(request.method==='HEAD'?undefined:body);
 } catch {response.writeHead(404);response.end('Not found');}
});
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Port 4173 is already in use. Close the other Data Seance window, then retry.':error.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log('Data Seance: http://127.0.0.1:4173/\nKeep this window open. Press Ctrl+C to stop.'));
