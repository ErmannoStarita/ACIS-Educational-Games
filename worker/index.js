// ACIS Educational Games - one Worker for the games site (static files) and the review API at /reviews (D1, free tier)
// Binding needed: D1 database bound as DB.  Table is created on first use.
const BAD = ["fuck","shit","bitch","bastard","asshole","dick","pussy","cunt","nigger","nigga","fag","slut","whore","retard","idiot","stupid","dumb","ugly","loser","kill yourself","kys","sex","porn","penis","vagina","damn","crap","hate you"];
const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
function json(o,s){return new Response(JSON.stringify(o),{status:s||200,headers:{...CORS,"Content-Type":"application/json","Cache-Control":"no-store"}})}
function clean(s,n){return String(s||"").replace(/[\u0000-\u001f<>]/g," ").replace(/\s+/g," ").trim().slice(0,n)}
function rude(s){const t=" "+s.toLowerCase().replace(/[^a-z฀-๿一-鿿 ]/g," ")+" ";return BAD.some(w=>t.includes(" "+w+" ")||t.includes(" "+w+"s "))}
async function hash(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("acis-games:"+s));return [...new Uint8Array(b)].slice(0,8).map(x=>x.toString(16).padStart(2,"0")).join("")}
async function setup(db){await db.prepare("CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, g TEXT NOT NULL, n TEXT NOT NULL, gp INTEGER, pr INTEGER, rp INTEGER, t TEXT, d INTEGER, h TEXT, hidden INTEGER DEFAULT 0)").run()}
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null,{headers:CORS});
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/reviews")) return env.ASSETS ? env.ASSETS.fetch(req) : json({ok:true,service:"ACIS games reviews"});
    if (!env.DB) return json({error:"Database not connected"},500);
    await setup(env.DB);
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
      const h = await hash(req.headers.get("CF-Connecting-IP")||"x");
      const now = Date.now();
      const c = await env.DB.prepare("SELECT COUNT(*) AS c FROM reviews WHERE h=? AND d>?").bind(h, now-10*60*1000).first();
      if (c && c.c >= 10) return json({error:"Too many reviews at once. Try again in a few minutes."},429);
      await env.DB.prepare("INSERT INTO reviews (g,n,gp,pr,rp,t,d,h) VALUES (?,?,?,?,?,?,?,?)").bind(g,n,st[0],st[1],st[2],t,now,h).run();
      return json({ok:true});
    }
    return json({error:"Method not allowed"},405);
  }
};
