import {createAccessToken,hashAccessToken,constantTimeEqual,parseYouTubeVideoId} from './security.js';
const H={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()'};
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json; charset=utf-8',...H}});
const fetcher=e=>e.FETCH||fetch;
function admin(r,e){const a=r.headers.get('Authorization')||'';return !!e.ADMIN_TOKEN&&a.startsWith('Bearer ')&&constantTimeEqual(a.slice(7),e.ADMIN_TOKEN);}
async function access(e){
 if(!e.YOUTUBE_CLIENT_ID||!e.YOUTUBE_CLIENT_SECRET||!e.YOUTUBE_REFRESH_TOKEN)throw Error('OAuth do canal Mannas ainda não foi configurado.');
 const r=await fetcher(e)('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:e.YOUTUBE_CLIENT_ID,client_secret:e.YOUTUBE_CLIENT_SECRET,refresh_token:e.YOUTUBE_REFRESH_TOKEN,grant_type:'refresh_token'})});
 const d=await r.json();if(!r.ok||!d.access_token)throw Error('Falha na autorização do YouTube.');return d.access_token;
}
async function videoDetails(id,t,e){
 const r=await fetcher(e)('https://youtube.googleapis.com/youtube/v3/videos?part=snippet,status&id='+encodeURIComponent(id),{headers:{Authorization:'Bearer '+t}});
 const d=await r.json();if(!r.ok||!d.items?.[0])throw Error('Vídeo não encontrado no canal conectado.');
 const v=d.items[0];if(v.status?.privacyStatus!=='unlisted')throw Error('O vídeo precisa estar como Não listado.');
 if(!e.YOUTUBE_CHANNEL_ID||v.snippet?.channelId!==e.YOUTUBE_CHANNEL_ID)throw Error('O vídeo não pertence ao canal oficial configurado da Mannas.');
}
async function deleteVideo(id,t,e){
 const r=await fetcher(e)('https://youtube.googleapis.com/youtube/v3/videos?id='+encodeURIComponent(id),{method:'DELETE',headers:{Authorization:'Bearer '+t}});
 if(r.status===204||r.status===404||r.status===410||r.ok)return;
 throw Error('YouTube não confirmou a exclusão ('+r.status+').');
}
async function find(token,e){
 if(!/^[a-f0-9]{64}$/.test(token))return null;
 return e.DB.prepare('SELECT id, youtube_video_id, display_name, note FROM youtube_messages WHERE token_hash=? AND revoked_at IS NULL AND expires_at>? LIMIT 1').bind(await hashAccessToken(token),Date.now()).first();
}
async function create(r,e){
 const b=await r.json().catch(()=>null);if(!b||typeof b!=='object')return json({error:'Dados inválidos.'},400);
 const name=String(b.displayName||'').trim().slice(0,80),note=String(b.note||'').trim().slice(0,500),videoId=parseYouTubeVideoId(b.youtubeUrl);
 if(!name)return json({error:'Informe o nome de quem receberá.'},400);
 if(!videoId)return json({error:'Cole um link válido do YouTube.'},400);
 if(b.consent!==true)return json({error:'Confirme a autorização para compartilhar o vídeo.'},400);
 let tokenAccess;try{tokenAccess=await access(e);await videoDetails(videoId,tokenAccess,e);}catch(x){return json({error:x.message},400);}
 const token=createAccessToken(),digest=await hashAccessToken(token),id=crypto.randomUUID(),created=Date.now(),expires=created+90*86400000;
 try{await e.DB.prepare('INSERT INTO youtube_messages(id,token_hash,youtube_video_id,display_name,note,created_at,expires_at,revoked_at) VALUES(?,?,?,?,?,?,?,NULL)').bind(id,digest,videoId,name,note,created,expires).run();}
 catch{return json({error:'Vídeo já cadastrado ou falha ao salvar.'},409);}
 return json({id,url:new URL('/mensagem/'+token,r.url).toString(),expiresAt:expires,displayName:name});
}
async function revoke(id,e){
 const row=await e.DB.prepare('SELECT id,youtube_video_id FROM youtube_messages WHERE id=? LIMIT 1').bind(id).first();if(!row)return {removed:false};
 await e.DB.prepare('UPDATE youtube_messages SET revoked_at=? WHERE id=?').bind(Date.now(),id).run();
 try{await deleteVideo(row.youtube_video_id,await access(e),e);await e.DB.prepare('DELETE FROM youtube_messages WHERE id=?').bind(id).run();return {removed:true,youtubeDeleted:true};}
 catch{return {removed:true,youtubeDeleted:false,pending:true};}
}
export async function cleanupExpired(e){
 const q=await e.DB.prepare('SELECT id,youtube_video_id FROM youtube_messages WHERE expires_at<=? OR revoked_at IS NOT NULL').bind(Date.now()).all(),rows=q.results||[];
 if(!rows.length)return {removed:0,pending:0};let t;try{t=await access(e);}catch{return {removed:0,pending:rows.length};}
 let removed=0,pending=0;for(const row of rows){try{await deleteVideo(row.youtube_video_id,t,e);await e.DB.prepare('DELETE FROM youtube_messages WHERE id=?').bind(row.id).run();removed++;}catch{pending++;}}
 return {removed,pending};
}
async function api(r,u,e){
 if(!admin(r,e))return json({error:'Acesso administrativo não autorizado.'},401);
 if(r.method==='POST'&&u.pathname==='/api/admin/messages')return create(r,e);
 if(r.method==='POST'&&u.pathname==='/api/admin/cleanup')return json(await cleanupExpired(e));
 const m=/^\/api\/admin\/messages\/([a-f0-9-]{36})$/.exec(u.pathname);
 if(r.method==='DELETE'&&m){const x=await revoke(m[1],e);return json(x,x.removed?200:404);}
 return json({error:'Rota não encontrada.'},404);
}
function errorPage(){return new Response('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mensagem indisponível | Mannas Cestas</title><body style="font:16px Arial;background:#fffaf5;color:#4b2028;text-align:center;padding:15vh 24px"><h1>Mensagem indisponível</h1><p>Este link expirou ou foi desativado.</p></body></html>',{status:404,headers:{'Content-Type':'text/html; charset=utf-8',...H}});}
export async function handleRequest(r,e){
 const u=new URL(r.url);
 if(u.pathname==='/robots.txt')return new Response('User-agent: *\nDisallow: /mensagem/\nDisallow: /gestao\nDisallow: /api/',{headers:{...H,'Content-Type':'text/plain'}});
 if(u.pathname==='/gestao')return Response.redirect(new URL('/gestao/',r.url),308);
 if(u.pathname==='/gestao/'){const x=await e.ASSETS.fetch(r),h=new Headers(x.headers);Object.entries(H).forEach(([k,v])=>h.set(k,v));h.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");return new Response(x.body,{status:x.status,headers:h});}
 if(u.pathname.startsWith('/api/admin/'))return api(r,u,e);
 const m=/^\/api\/messages\/([a-f0-9]{64})$/.exec(u.pathname);
 if(r.method==='GET'&&m){const x=await find(m[1],e);if(!x)return json({error:'Mensagem indisponível.'},404);return json({displayName:x.display_name,note:x.note,embedUrl:'https://www.youtube-nocookie.com/embed/'+x.youtube_video_id+'?rel=0'});}
 const p=/^\/mensagem\/([a-f0-9]{64})\/?$/.exec(u.pathname);
 if(r.method==='GET'&&p){if(!await find(p[1],e))return errorPage();const x=await e.ASSETS.fetch(new Request(new URL('/mensagem/index.html',r.url))),h=new Headers(x.headers);Object.entries(H).forEach(([k,v])=>h.set(k,v));h.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://www.youtube.com; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");return new Response(x.body,{status:x.status,headers:h});}
 return e.ASSETS.fetch(r);
}
export default {fetch:handleRequest,scheduled(_c,e,ctx){ctx.waitUntil(cleanupExpired(e));}};
