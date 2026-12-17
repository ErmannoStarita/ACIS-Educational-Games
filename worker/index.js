// ACIS Educational Games - one Worker for the games site (static files) and the review API at /reviews (D1, free tier)
// Binding needed: D1 database bound as DB.  Table is created on first use.
// Teacher page: /teacher. It needs the Cloudflare secret TEACHER_PASSWORD (Settings > Variables and Secrets).
const BAD = ["fuck","shit","bitch","bastard","asshole","dick","pussy","cunt","nigger","nigga","fag","slut","whore","retard","idiot","stupid","dumb","ugly","loser","kill yourself","kys","sex","porn","penis","vagina","damn","crap","hate you"];
const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
function json(o,s){return new Response(JSON.stringify(o),{status:s||200,headers:{...CORS,"Content-Type":"application/json","Cache-Control":"no-store"}})}
function clean(s,n){return String(s||"").replace(/[\u0000-\u001f<>]/g," ").replace(/\s+/g," ").trim().slice(0,n)}
function rude(s){const t=" "+s.toLowerCase().replace(/[^a-z฀-๿一-鿿 ]/g," ")+" ";return BAD.some(w=>t.includes(" "+w+" ")||t.includes(" "+w+"s "))}
async function hash(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("acis-games:"+s));return [...new Uint8Array(b)].slice(0,8).map(x=>x.toString(16).padStart(2,"0")).join("")}
async function setup(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, g TEXT NOT NULL, n TEXT NOT NULL, gp INTEGER, pr INTEGER, rp INTEGER, t TEXT, d INTEGER, h TEXT, hidden INTEGER DEFAULT 0)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS teacher_fail (h TEXT, d INTEGER)").run();
}
async function same(a,b){
  const x=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(a))));
  const y=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(b))));
  let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;
}
// Checks the teacher password. Returns null when it is right, or an error Response.
async function teacherCheck(env,req,pw){
  if(!env.TEACHER_PASSWORD) return json({error:"The teacher password is not set yet. Add the secret TEACHER_PASSWORD in Cloudflare."},503);
  const h=await hash("t:"+(req.headers.get("CF-Connecting-IP")||"x"));
  const now=Date.now();
  const f=await env.DB.prepare("SELECT COUNT(*) AS c FROM teacher_fail WHERE h=? AND d>?").bind(h,now-15*60*1000).first();
  if(f&&f.c>=8) return json({error:"Too many wrong passwords. Wait 15 minutes."},429);
  if(await same(pw||"",env.TEACHER_PASSWORD)) return null;
  await env.DB.prepare("INSERT INTO teacher_fail (h,d) VALUES (?,?)").bind(h,now).run();
  await env.DB.prepare("DELETE FROM teacher_fail WHERE d<?").bind(now-24*60*60*1000).run();
  return json({error:"Wrong password."},401);
}
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null,{headers:CORS});
    const url = new URL(req.url);
    if (url.pathname === "/teacher" || url.pathname === "/teacher/") return new Response(TEACHER_PAGE,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY"}});
    if (!url.pathname.startsWith("/reviews")) return env.ASSETS ? env.ASSETS.fetch(req) : json({ok:true,service:"ACIS games reviews"});
    if (!env.DB) return json({error:"Database not connected"},500);
    await setup(env.DB);
    if (url.pathname === "/reviews/teacher") {
      if (req.method !== "POST") return json({error:"Method not allowed"},405);
      let b; try { b = await req.json(); } catch(e) { return json({error:"Bad request"},400); }
      const bad = await teacherCheck(env,req,b.pw);
      if (bad) return bad;
      if (b.action === "delete") {
        const ids = (Array.isArray(b.ids)?b.ids:[]).map(Number).filter(x=>Number.isInteger(x)&&x>0).slice(0,500);
        if (!ids.length) return json({error:"No reviews selected."},400);
        const r = await env.DB.prepare("DELETE FROM reviews WHERE id IN ("+ids.map(()=>"?").join(",")+")").bind(...ids).run();
        return json({ok:true,deleted:(r.meta&&r.meta.changes)||0});
      }
      const r = await env.DB.prepare("SELECT id,g,n,gp,pr,rp,t,d FROM reviews ORDER BY id DESC LIMIT 5000").all();
      return json({list:r.results||[]});
    }
    if (req.method === "GET") {
      const r = await env.DB.prepare("SELECT id,g,n,gp,pr,rp,t,d FROM reviews WHERE hidden=0 ORDER BY id DESC LIMIT 5000").all();
      return json({list:r.results||[]});
    }
    if (req.method === "POST") {
      let b; try { b = await req.json(); } catch(e) { return json({error:"Bad request"},400); }
      const g = clean(b.g,4), n = clean(b.n,30), t = clean(b.t,200);
      const st = [b.gp,b.pr,b.rp].map(x=>Math.round(Number(x)));
      if (!/^[0-9]{1,4}$/.test(g)) return json({error:"Unknown game"},400);
      if (n.length < 2) return json({error:"Write your name."},400);
      if (t.length < 3) return json({error:"Write one reason for your stars."},400);
      if (st.some(x=>!(x>=1&&x<=5))) return json({error:"Give 1 to 5 stars for all 3."},400);
      if (/https?:|www\.|\.com|\.net/i.test(n+" "+t)) return json({error:"Links are not allowed in reviews."},400);
      if (rude(n+" "+t)) return json({error:"Please keep it kind: review the game, not the person."},400);
      // No limit on how many reviews a student writes (whole class shares one school network).
      const h = await hash(req.headers.get("CF-Connecting-IP")||"x");
      await env.DB.prepare("INSERT INTO reviews (g,n,gp,pr,rp,t,d,h) VALUES (?,?,?,?,?,?,?,?)").bind(g,n,st[0],st[1],st[2],t,Date.now(),h).run();
      return json({ok:true});
    }
    return json({error:"Method not allowed"},405);
  }
};

const TEACHER_PAGE = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Teacher: game reviews</title>
<style>
body{font:15px/1.4 system-ui,Segoe UI,Arial,sans-serif;margin:0;background:#14161c;color:#eee}
header{padding:16px 20px;background:#b3122e}h1{margin:0;font-size:20px}
main{padding:16px 20px}input,select,button{font:inherit;padding:7px 10px;border-radius:6px;border:1px solid #555;background:#20232b;color:#eee}
button{cursor:pointer;background:#2d6cdf;border-color:#2d6cdf}button.del{background:#c0392b;border-color:#c0392b}button:disabled{opacity:.5;cursor:default}
.bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}
table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border-bottom:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}
th{position:sticky;top:0;background:#1c1f27}tr.sel{background:#3a2326}td.t{max-width:420px}a{color:#8fb8ff}
#msg{min-height:20px;color:#ffd27a}.small{color:#aaa;font-size:13px}
</style></head><body>
<header><h1>Teacher: game reviews</h1></header>
<main>
<form id="lf" class="bar" autocomplete="off"><label>Teacher password <input id="pw" type="password" required></label><button>Show reviews</button></form>
<div id="msg"></div>
<div id="tools" hidden>
<div class="bar"><input id="q" placeholder="Search name, game or text"><select id="gf"><option value="">All games</option></select>
<button type="button" id="all">Select all shown</button><button type="button" id="none">Clear</button>
<button type="button" class="del" id="del" disabled>Delete selected (0)</button><button type="button" id="reload">Refresh</button></div>
<div class="small" id="count"></div>
<table><thead><tr><th></th><th>When</th><th>Name</th><th>Game</th><th>Gameplay</th><th>Presentation</th><th>Replay</th><th>Reason</th></tr></thead><tbody id="tb"></tbody></table>
</div>
</main>
<script>
var PW="",LIST=[],SEL=new Set(),TITLES={};
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;","'":"&#39;"}[c]})}
function stars(n){return "\\u2605".repeat(n||0)+"\\u2606".repeat(5-(n||0))}
async function titles(){try{var h=await (await fetch("/",{cache:"no-store"})).text();var re=/\\{"?n"?:\\s*"(\\d+)",\\s*"?title"?:\\s*"((?:[^"\\\\]|\\\\.)*)",\\s*"?by"?:\\s*"((?:[^"\\\\]|\\\\.)*)"/g,m;while((m=re.exec(h))){try{TITLES[m[1]]=JSON.parse('"'+m[2]+'"')+" by "+JSON.parse('"'+m[3]+'"')}catch(e){}}}catch(e){}}
async function call(body){body.pw=PW;var r=await fetch("/reviews/teacher",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});var o=await r.json().catch(function(){return {}});if(!r.ok)throw new Error(o.error||"Something went wrong.");return o}
async function load(){$("msg").textContent="Loading\\u2026";var o=await call({action:"list"});LIST=o.list||[];SEL.clear();
 var gs=[...new Set(LIST.map(function(x){return x.g}))].sort(function(a,b){return a-b});var cur=$("gf").value;
 $("gf").innerHTML='<option value="">All games</option>'+gs.map(function(g){return '<option value="'+esc(g)+'">'+esc(g+" "+(TITLES[g]||""))+'</option>'}).join("");$("gf").value=cur;
 $("tools").hidden=false;$("msg").textContent="";paint()}
function shown(){var q=$("q").value.toLowerCase(),gf=$("gf").value;return LIST.filter(function(x){if(gf&&x.g!==gf)return false;if(!q)return true;return (x.n+" "+x.t+" "+x.g+" "+(TITLES[x.g]||"")).toLowerCase().indexOf(q)>=0})}
function paint(){var s=shown();$("count").textContent=s.length+" shown of "+LIST.length+" reviews";
 $("tb").innerHTML=s.map(function(x){var on=SEL.has(x.id);return '<tr class="'+(on?"sel":"")+'"><td><input type="checkbox" data-id="'+x.id+'"'+(on?" checked":"")+'></td><td>'+esc(new Date(x.d).toLocaleString())+'</td><td>'+esc(x.n)+'</td><td><a href="/#play-'+esc(x.g)+'" target="_blank" rel="noopener">'+esc(x.g)+'</a> '+esc(TITLES[x.g]||"")+'</td><td>'+stars(x.gp)+'</td><td>'+stars(x.pr)+'</td><td>'+stars(x.rp)+'</td><td class="t">'+esc(x.t)+'</td></tr>'}).join("");
 $("del").textContent="Delete selected ("+SEL.size+")";$("del").disabled=!SEL.size}
$("lf").addEventListener("submit",async function(e){e.preventDefault();PW=$("pw").value;try{await titles();await load()}catch(err){$("msg").textContent=err.message;$("tools").hidden=true}});
$("tb").addEventListener("change",function(e){var c=e.target;if(!c.dataset.id)return;var id=+c.dataset.id;if(c.checked)SEL.add(id);else SEL.delete(id);paint()});
$("q").addEventListener("input",paint);$("gf").addEventListener("change",paint);
$("all").addEventListener("click",function(){shown().forEach(function(x){SEL.add(x.id)});paint()});
$("none").addEventListener("click",function(){SEL.clear();paint()});
$("reload").addEventListener("click",function(){load().catch(function(err){$("msg").textContent=err.message})});
$("del").addEventListener("click",async function(){if(!SEL.size)return;if(!confirm("Delete "+SEL.size+" review(s)? This cannot be undone."))return;
 try{var o=await call({action:"delete",ids:[...SEL]});$("msg").textContent=o.deleted+" review(s) deleted.";var m=$("msg").textContent;await load();$("msg").textContent=m}catch(err){$("msg").textContent=err.message}});
</script></body></html>`;
