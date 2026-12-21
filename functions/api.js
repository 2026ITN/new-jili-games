// Cloudflare Pages Function: /api?action=...  D1 binding: DB
const J=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json',...h}});
const err=(e,s=422)=>J({ok:false,error:e},s);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const rand=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
async function hashPw(pw,salt=rand(16)){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},k,256);return salt+'$'+hex(b)}
async function verifyPw(pw,stored){if(!stored?.includes('$'))return false;return await hashPw(pw,stored.split('$')[0])===stored}
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const RATES={agent:{deposit:5,withdraw:5},master:{deposit:8,withdraw:6}};
const fmtUid=n=>n?String(n).padStart(5,'0'):null;
const roleLabel=r=>r==='master'?'Master Agent':r==='agent'?'Agent':r==='admin'?'Admin':'User';
const pub=u=>({id:u.id,uid:fmtUid(u.uid),uid_num:u.uid||null,username:u.username,role:u.role,role_label:roleLabel(u.role),parent_id:u.parent_id||null,promo_code:u.promo_code||null,promo_agent_id:u.promo_agent_id||null,rates:RATES[u.role]||null,unique_id:fmtUid(u.uid),balance:+u.balance,commission_balance:+u.commission_balance,...statusInfo(u)});
const parseUid=v=>{const s=String(v??'').trim();return /^\d{1,15}$/.test(s)?parseInt(s,10):null};
const promoFor=(username,id)=>String(username);const legacyPromoFor=(username,id)=>(String(username).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10)||'NG')+'-'+String(id).padStart(6,'0');
const amt=v=>{const a=Math.round(+v*100)/100;return a>0?a:null};
const BET_CAPS={crash:10000,aviator:10000,jet:10000,rocket:10000,slots:5000,slot:5000,elements:5000,baccarat:100,roulette:36,teenpatti:100,andarbahar:100,sicbo:200,dice:1000,mines:25000,hilo:10000,wheel:1000,plinko:1000,scratch:1000,fishing:1000};
const betCap=g=>{const k=String(g||'').toLowerCase().replace(/[^a-z]/g,'');for(const key in BET_CAPS)if(k.includes(key))return BET_CAPS[key];return 1000};
const clean=(v,n=80)=>String(v||'').trim().slice(0,n);
const effStatus=u=>{if(!u)return'active';const st=u.account_status||(u.is_blocked?'blocked':'active');
 if(st==='suspended'&&u.status_until&&Date.now()>=+u.status_until)return'active';return['suspended','blocked'].includes(st)?st:'active'};
const statusInfo=u=>({account_status:effStatus(u),status_reason:effStatus(u)==='active'?null:(u.status_reason||null),status_until:effStatus(u)==='suspended'?(+u.status_until||null):null,status_by:u.status_by||null,status_at:u.status_at||null});
const restrictedResp=u=>J({ok:false,error:effStatus(u)==='suspended'?'account_suspended':'account_blocked',...statusInfo(u)},403);
async function clearExpired(DB,u){if(u&&(u.account_status==='suspended')&&u.status_until&&Date.now()>=+u.status_until){
 await DB.prepare(`UPDATE users SET account_status='active',is_blocked=0,status_reason=NULL,status_until=NULL WHERE id=?`).bind(u.id).run();
 u.account_status='active';u.is_blocked=0;u.status_reason=null;u.status_until=null;}return u}
async function setAccountStatus(DB,actor,targetId,inp){
 const t=await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(targetId).first();
 if(!t)return err('user_not_found',404);if(t.role==='admin')return err('cannot_block_admin',403);
 if(t.id===actor.id)return err('cannot_block_self',403);
 let st=String(inp.status||'').toLowerCase();
 if(!st)st=inp.blocked?'blocked':'active';
 if(!['active','suspended','blocked'].includes(st))return err('bad_status');
 const reason=st==='active'?null:(clean(inp.reason,300)||null);
 let until=null;
 if(st==='suspended'){const h=Number(inp.duration_hours);
  if(inp.until&&Number.isFinite(+inp.until)&&+inp.until>Date.now())until=Math.round(+inp.until);
  else if(Number.isFinite(h)&&h>0)until=Date.now()+Math.round(Math.min(h,24*365)*3600000);}
 await DB.prepare(`UPDATE users SET account_status=?,is_blocked=?,status_reason=?,status_until=?,status_by=?,status_at=? WHERE id=?`)
  .bind(st,st==='active'?0:1,reason,until,actor.id,Date.now(),t.id).run();
 if(st!=='active')await DB.prepare(`DELETE FROM sessions WHERE user_id=?`).bind(t.id).run();
 const u=await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(t.id).first();
 return J({ok:true,blocked:st!=='active',username:u.username,...statusInfo(u)});}
const normSender=v=>{let x=String(v||'').replace(/[^0-9+]/g,'');if(x.startsWith('+880'))x='0'+x.slice(4);else if(x.startsWith('880')&&x.length===13)x='0'+x.slice(3);return x};
const WD_PROVIDERS={MFS:['bKash','Nagad','Rocket','Upay'],PSP:['tap','Dmoney','iPay','OK Wallet','SureCash','TeleCash','CellFin','mCash','MyCash'],Crypto:['USDT (TRC20)','USDT (BEP20)','USDT (ERC20)']};
function parsePayout(inp){
 const category=clean(inp.category,20);
 if(category==='Bank'){
  const d={category,provider:'Bank',holder_name:clean(inp.holder_name||inp.payout_name),account:clean(inp.payout_account||inp.sender,30).replace(/[\s-]/g,''),bank_name:clean(inp.bank_name),branch:clean(inp.branch),routing_number:clean(inp.routing_number,9).replace(/[^0-9]/g,'')};
  if(d.holder_name.length<2||!/^[A-Za-z0-9]{6,30}$/.test(d.account)||d.bank_name.length<2||d.branch.length<2||!/^[0-9]{9}$/.test(d.routing_number))throw['bad_bank_details',422];
  return{method:'Bank',account:d.account,details:d};
 }
 const provider=clean(inp.provider,40),name=clean(inp.payout_name||inp.name);
 let account=clean(inp.payout_account||inp.sender,100);
 if(!WD_PROVIDERS[category]?.includes(provider)||name.length<2)throw['bad_payout',422];
 if(category==='MFS'){account=normSender(account);if(!/^01[3-9][0-9]{8}$/.test(account))throw['bad_payout',422]}
 if(category==='PSP'&&!/^[A-Za-z0-9+.-]{6,30}$/.test(account))throw['bad_payout',422];
 if(category==='Crypto'&&!/^[A-Za-z0-9]{20,100}$/.test(account))throw['bad_payout',422];
 return{method:`${category} · ${provider}`,account,details:{category,provider,name,account}};
}

/* ensure() must NEVER take the whole API down: a migration hiccup on live
   data (e.g. duplicate rows blocking a UNIQUE index, or a concurrent
   isolate adding the same column) previously threw before handle()'s
   try/catch, so Cloudflare returned bare "error code: 1101" for every
   action and all apps showed "no internet". Schema already migrated on
   live D1, so on failure we continue serving and retry after 60s. */
let _ensureP=null,_ensureFailAt=0;
function ensure(DB){
 if(_ensureP)return _ensureP;
 if(Date.now()-_ensureFailAt<60000)return Promise.resolve();
 _ensureP=ensureOnce(DB).catch(()=>{_ensureP=null;_ensureFailAt=Date.now();});
 return _ensureP;
}
const tryRun=async p=>{try{await p}catch{}};
async function ensureOnce(DB){
 await DB.batch([
  DB.prepare(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'user',parent_id INTEGER,balance REAL NOT NULL DEFAULT 0,commission_balance REAL NOT NULL DEFAULT 0,is_blocked INTEGER NOT NULL DEFAULT 0,created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,agent_id INTEGER,type TEXT NOT NULL,amount REAL NOT NULL,method TEXT DEFAULT 'Bangla QR',trxid TEXT,sender TEXT,status TEXT DEFAULT 'pending',created_at TEXT DEFAULT CURRENT_TIMESTAMP,decided_at TEXT)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,delta REAL NOT NULL,balance_after REAL NOT NULL,kind TEXT NOT NULL,ref TEXT DEFAULT '',created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT NOT NULL)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER,csrf TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS bets(id TEXT PRIMARY KEY,user_id INTEGER NOT NULL,game TEXT NOT NULL,stake REAL NOT NULL,payout REAL,status TEXT NOT NULL DEFAULT 'open',client_ref TEXT,created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL,settled_at INTEGER)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS topup_reversals(id INTEGER PRIMARY KEY AUTOINCREMENT,original_ledger_id INTEGER NOT NULL,actor_id INTEGER NOT NULL,sender_id INTEGER,recipient_id INTEGER NOT NULL,amount REAL NOT NULL,reason TEXT NOT NULL,idem TEXT UNIQUE NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS sms_events(id INTEGER PRIMARY KEY AUTOINCREMENT,event_hash TEXT UNIQUE,trxid TEXT,method TEXT,amount REAL,sender TEXT,request_id INTEGER,result TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`INSERT OR IGNORE INTO settings(k,v) VALUES('house_edge','30'),('agent_commission','5'),('agent_deposit_commission','5'),('agent_withdraw_commission','5'),('master_deposit_commission','8'),('master_withdraw_commission','6'),('promo_profit_share','5'),('remote_banner_en',''),('remote_banner_bn',''),('remote_notice_en',''),('remote_notice_bn',''),('maintenance','0'),('maintenance_msg_en',''),('maintenance_msg_bn',''),('feat_ads','1'),('feat_deposit','1'),('feat_withdraw','1'),('feat_registration','1'),('min_app_version',''),('force_update_url',''),('upd_games_min',''),('upd_games_latest',''),('upd_games_changelog_en',''),('upd_games_changelog_bn',''),('upd_games_force','0'),('upd_games_url',''),('upd_agent_min',''),('upd_agent_latest',''),('upd_agent_changelog_en',''),('upd_agent_changelog_bn',''),('upd_agent_force','0'),('upd_agent_url',''),('upd_admin_min',''),('upd_admin_latest',''),('upd_admin_changelog_en',''),('upd_admin_changelog_bn',''),('upd_admin_force','0'),('upd_admin_url',''),('upd_pay_min',''),('upd_pay_latest',''),('upd_pay_changelog_en',''),('upd_pay_changelog_bn',''),('upd_pay_force','0'),('upd_pay_url',''),('legacy_game_result','1'),('turnover_ratio','1'),('min_bet','10'),('perf_mode','auto')`)
 ]);
 const lcols=(await DB.prepare(`PRAGMA table_info(ledger)`).all()).results.map(c=>c.name);
 if(!lcols.includes('counterparty_id'))await tryRun(DB.prepare(`ALTER TABLE ledger ADD COLUMN counterparty_id INTEGER`).run());
 if(!lcols.includes('request_id'))await tryRun(DB.prepare(`ALTER TABLE ledger ADD COLUMN request_id INTEGER`).run());
 if(!lcols.includes('wallet'))await tryRun(DB.prepare(`ALTER TABLE ledger ADD COLUMN wallet TEXT DEFAULT 'balance'`).run());
 if(!lcols.includes('reversed_amount'))await tryRun(DB.prepare(`ALTER TABLE ledger ADD COLUMN reversed_amount REAL NOT NULL DEFAULT 0`).run());
 const rcols=(await DB.prepare(`PRAGMA table_info(requests)`).all()).results.map(c=>c.name);
 if(!rcols.includes('payout_details'))await tryRun(DB.prepare(`ALTER TABLE requests ADD COLUMN payout_details TEXT`).run());
 const cols=(await DB.prepare(`PRAGMA table_info(users)`).all()).results.map(c=>c.name);
 if(!cols.includes('promo_code'))await tryRun(DB.prepare(`ALTER TABLE users ADD COLUMN promo_code TEXT`).run());
 if(!cols.includes('promo_agent_id'))await tryRun(DB.prepare(`ALTER TABLE users ADD COLUMN promo_agent_id INTEGER`).run());
 if(!cols.includes('uid'))await tryRun(DB.prepare(`ALTER TABLE users ADD COLUMN uid INTEGER`).run());
 for(const[c,t]of[['account_status',"TEXT DEFAULT 'active'"],['status_reason','TEXT'],['status_until','INTEGER'],['status_by','INTEGER'],['status_at','INTEGER']])
  if(!cols.includes(c))await tryRun(DB.prepare(`ALTER TABLE users ADD COLUMN ${c} ${t}`).run());
 await DB.prepare(`UPDATE users SET account_status='blocked' WHERE is_blocked=1 AND (account_status IS NULL OR account_status='active')`).run();
 await tryRun(DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_uid ON users(uid) WHERE uid IS NOT NULL`).run());
 const noUid=(await DB.prepare(`SELECT id FROM users WHERE role<>'admin' AND uid IS NULL ORDER BY id`).all()).results;
 if(noUid.length){let next=((await DB.prepare(`SELECT COALESCE(MAX(uid),0) m FROM users`).first()).m)||0;
  for(const r of noUid)await DB.prepare(`UPDATE users SET uid=? WHERE id=? AND uid IS NULL`).bind(++next,r.id).run();}
 await tryRun(DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_ledger_topup_idem ON ledger(user_id,kind,ref) WHERE kind IN('topup_to_user','admin_topup') AND ref LIKE 'topup:%'`).run());
 const bcols=(await DB.prepare(`PRAGMA table_info(bets)`).all()).results.map(c=>c.name);
 if(!bcols.includes('house_edge'))await tryRun(DB.prepare(`ALTER TABLE bets ADD COLUMN house_edge REAL`).run());
 await tryRun(DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_bets_client_ref ON bets(user_id,client_ref) WHERE client_ref IS NOT NULL`).run());
 await tryRun(DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_promo ON users(promo_code) WHERE promo_code IS NOT NULL`).run());
 const noPromo=(await DB.prepare(`SELECT id,username,promo_code FROM users WHERE role IN('agent','master') AND (promo_code IS NULL OR promo_code='' OR promo_code<>username)`).all()).results;
 for(const a of noPromo)await DB.prepare(`UPDATE users SET promo_code=? WHERE id=?`).bind(promoFor(a.username,a.id),a.id).run();
 const admin=await DB.prepare(`SELECT id FROM users WHERE role='admin'`).first();
 if(!admin)await DB.prepare(`INSERT INTO users(username,password_hash,role) VALUES('admin',?,'admin')`).bind(await hashPw('admin123')).run();
}
let _setCache=null,_setAt=0;
async function allSettings(DB){if(_setCache&&Date.now()-_setAt<2000)return _setCache;const{results}=await DB.prepare(`SELECT k,v FROM settings`).all();_setCache=Object.fromEntries(results.map(r=>[r.k,r.v]));_setAt=Date.now();return _setCache}
async function setting(DB,k,d=''){const m=await allSettings(DB);return k in m?m[k]:d}
/* Global minimum bet: Admin-set, default 10 (matches Admin panel). Seed is INSERT OR IGNORE, so an existing value is never overwritten. */
async function minBet(DB){const v=+await setting(DB,'min_bet','10');return Number.isFinite(v)&&v>0?Math.min(20000,Math.max(0.5,Math.round(v*100)/100)):10}
const APP_KEYS=['games','agent','admin','pay'];
const VER_RE=/^[0-9]+(\.[0-9]+){0,3}$/;
function verCmp(a,b){const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<4;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0)}return 0}
async function remoteConfig(DB){const g=async(k,d='')=>await setting(DB,k,d);const b=async(k,d='1')=>(await g(k,d))==='1';
 const apps={};
 for(const a of APP_KEYS)apps[a]={min_version:await g(`upd_${a}_min`),latest_version:await g(`upd_${a}_latest`),
  changelog_en:await g(`upd_${a}_changelog_en`),changelog_bn:await g(`upd_${a}_changelog_bn`),
  force:await b(`upd_${a}_force`,'0'),download_url:await g(`upd_${a}_url`)};
 return{banner_en:await g('remote_banner_en'),banner_bn:await g('remote_banner_bn'),notice_en:await g('remote_notice_en'),notice_bn:await g('remote_notice_bn'),
 maintenance:await b('maintenance','0'),maintenance_msg_en:await g('maintenance_msg_en'),maintenance_msg_bn:await g('maintenance_msg_bn'),
 perf_mode:['auto','high','lite'].includes(await g('perf_mode','auto'))?await g('perf_mode','auto'):'auto',features:{ads:false,deposit:await b('feat_deposit'),withdraw:await b('feat_withdraw'),registration:await b('feat_registration')},
 apps,
 /* Legacy single-version fields: only old installed apps (pre per-app) read these. */
 min_app_version:await g('min_app_version'),force_update_url:await g('force_update_url')};}
const r2=v=>Math.round(v*100)/100;
function logStmt(DB,uid,delta,kind,ref='',cp=null,req=null,wallet='balance'){
 return DB.prepare(`INSERT INTO ledger(user_id,delta,balance_after,kind,ref,counterparty_id,request_id,wallet) SELECT ?,?,(SELECT ${wallet==='commission'?'commission_balance':'balance'} FROM users WHERE id=?),?,?,?,?,? WHERE (SELECT changes())>0`).bind(uid,r2(delta),uid,kind,ref,cp,req,wallet);
}
async function adjust(DB,uid,delta,kind,ref='',cp=null,req=null,wallet='balance'){
 delta=r2(delta);const col=wallet==='commission'?'commission_balance':'balance';
 const upd=delta<0?DB.prepare(`UPDATE users SET ${col}=ROUND(${col}+?,2) WHERE id=? AND ${col}+?>=-0.001`).bind(delta,uid,delta)
                  :DB.prepare(`UPDATE users SET ${col}=ROUND(${col}+?,2) WHERE id=?`).bind(delta,uid);
 const res=await DB.batch([upd,logStmt(DB,uid,delta,kind,ref,cp,req,wallet)]);
 return res[0].meta.changes>0;
}
async function transfer(DB,from,to,amount,kindFrom,kindTo,ref='',req=null){
 amount=r2(amount);
 if(!await adjust(DB,from,-amount,kindFrom,ref,to,req))return false;
 await adjust(DB,to,amount,kindTo,ref,from,req);return true;
}
async function claim(DB,id,status){const r=await DB.prepare(`UPDATE requests SET status=?,decided_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending'`).bind(status,id).run();return r.meta.changes>0}
async function turnoverFor(DB,uid){
 const ratio=Math.max(0,Math.min(10,+await setting(DB,'turnover_ratio','1')||0));
 const dep=await DB.prepare(`SELECT (SELECT COALESCE(SUM(amount),0) FROM requests WHERE user_id=? AND type='deposit' AND status='approved')+(SELECT COALESCE(SUM(CASE WHEN kind='topup_reverse' THEN delta WHEN delta>0 AND (kind='topup' OR (kind='deposit' AND request_id IS NULL)) THEN delta ELSE 0 END),0) FROM ledger WHERE user_id=?) v`).bind(uid,uid).first();
 const bet=await DB.prepare(`SELECT COALESCE(SUM(stake),0) v FROM bets WHERE user_id=? AND status='settled'`).bind(uid).first();
 const deposit_total=r2(+dep.v||0),completed=r2(+bet.v||0),required=r2(deposit_total*ratio),remaining=r2(Math.max(0,required-completed));
 return{ratio,deposit_total,required,completed,remaining,percent:required>0?Math.min(100,Math.round(completed/required*10000)/100):100,can_withdraw:remaining<=0.001};
}
function turnoverRow(ratio,depositTotal,settledBet){
 const required=r2((+depositTotal||0)*ratio),completed=r2(+settledBet||0),remaining=r2(Math.max(0,required-completed));
 return{ratio,deposit_total:r2(+depositTotal||0),required,completed,remaining,percent:required>0?Math.min(100,Math.round(completed/required*10000)/100):100,can_withdraw:remaining<=0.001};
}
async function rateFor(DB,role,type){const d=RATES[role]?.[type]??0;return +await setting(DB,`${role}_${type}_commission`,String(d))}
async function creditCommission(DB,agent,amount,type,ref){
 const rate=await rateFor(DB,agent.role,type);const commission=Math.round(amount*rate)/100;
 if(commission>0)await adjust(DB,agent.id,commission,'commission',ref+':'+type+':'+rate+'%',null,parseInt(String(ref).match(/req:(\d+)/)?.[1])||null,'commission');
 return commission;
}
async function descendants(DB,rootId){
 const{results}=await DB.prepare(`WITH RECURSIVE tree(id) AS(SELECT id FROM users WHERE parent_id=? UNION ALL SELECT u.id FROM users u JOIN tree t ON u.parent_id=t.id) SELECT id FROM tree`).bind(rootId).all();
 return results.map(r=>r.id);
}
async function createAccount(DB,username,password,role,parent,promoAgent=null){
 username=String(username||'').trim();
 if(!/^[A-Za-z0-9_.-]{3,60}$/.test(username))throw['bad_username',422];
 if(String(password||'').length<6)throw['password_too_short',422];
 if(await DB.prepare(`SELECT id FROM users WHERE username=? COLLATE NOCASE`).bind(username).first())throw['username_taken',409];
 const r=await DB.prepare(`INSERT INTO users(username,password_hash,role,parent_id,promo_agent_id,uid) VALUES(?,?,?,?,?,(SELECT COALESCE(MAX(uid),0)+1 FROM users))`).bind(username,await hashPw(password),role,parent,promoAgent).run();
 const id=r.meta.last_row_id;
 if(role==='agent'||role==='master')await DB.prepare(`UPDATE users SET promo_code=? WHERE id=?`).bind(promoFor(username,id),id).run();
 return id;
}

async function handle(ctx,_retried){
 const{request,env}=ctx;
 const DB=env.DB; if(!DB)return err('db_binding_missing',503);
 const url=new URL(request.url),action=url.searchParams.get('action')||'';
 /* Hot poll actions must not wait on (or die with) schema migration:
    schema already exists on live D1; migrate in background instead. */
 if(action==='public_settings'||action==='csrf'){try{ctx.waitUntil&&ctx.waitUntil(ensure(DB))}catch{}}
 else await ensure(DB);
 let inp={}; if(request.method==='POST'){try{inp=await request.json()}catch{}}
 const cookies=Object.fromEntries((request.headers.get('cookie')||'').split(';').map(s=>s.trim().split('=').map(decodeURIComponent)).filter(x=>x[0]));
 const hdrToken=request.headers.get('x-session-token')||'';let sess=(cookies.ngsess||hdrToken)?await DB.prepare(`SELECT * FROM sessions WHERE token=?`).bind(cookies.ngsess||hdrToken).first():null;
 const me=async()=>{if(!sess?.user_id)return null;let u=await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(sess.user_id).first();return u?await clearExpired(DB,u):null};
 const need=async(...roles)=>{const u=await me();if(!u)throw['login_required',401];if(effStatus(u)!=='active')throw{__resp:restrictedResp(u)};if(roles.length&&!roles.includes(u.role))throw['forbidden',403];return u};
 const csrf=()=>{if(!sess||(inp.csrf||request.headers.get('x-csrf-token'))!==sess.csrf)throw['bad_csrf',403]};
 const newSess=async(uid)=>{const token=rand(32),c=rand(32);await DB.prepare(`INSERT INTO sessions(token,user_id,csrf) VALUES(?,?,?)`).bind(token,uid,c).run();return{token,csrf:c,header:`ngsess=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`}};
 try{
  switch(action){
   case 'csrf':{ if(sess)return J({ok:true,csrf:sess.csrf,session_token:sess.token}); const s=await newSess(null); return J({ok:true,csrf:s.csrf,session_token:s.token},200,{'Set-Cookie':s.header}); }
   case 'public_settings': return J({ok:true,min_bet:await minBet(DB),house_edge:+await setting(DB,'house_edge','30'),house_edge_updated_at:+await setting(DB,'house_edge_updated_at','0')||null,turnover_ratio:Math.max(0,Math.min(10,+await setting(DB,'turnover_ratio','1')||0)),server_time:Date.now(),remote:await remoteConfig(DB)});
   case 'register':{csrf();{const rc=await remoteConfig(DB);if(rc.maintenance)return err('maintenance',503);if(!rc.features.registration)return err('registration_closed',403);}let parent=null,promoAgent=null;
     if(inp.promo_code){const a=await DB.prepare(`SELECT id,username FROM users WHERE role IN('agent','master') AND is_blocked=0 AND (UPPER(username)=UPPER(?) OR UPPER(promo_code)=UPPER(?))`).bind(String(inp.promo_code).trim()).first();let ag=a;if(!ag){const all=(await DB.prepare(`SELECT id,username FROM users WHERE role IN('agent','master') AND is_blocked=0`).all()).results;ag=all.find(x=>legacyPromoFor(x.username,x.id).toUpperCase()===String(inp.promo_code).trim().toUpperCase())}if(!ag)return err('promo_not_found');promoAgent=ag.id;parent=ag.id}
     if(inp.agent){const a=await DB.prepare(`SELECT id FROM users WHERE username=? AND role IN('agent','master') AND is_blocked=0`).bind(inp.agent).first();if(!a)return err('agent_not_found');parent=a.id}
     const id=await createAccount(DB,inp.username,inp.password,'user',parent,promoAgent);const s=await newSess(id);const u=await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(id).first();
     return J({ok:true,user:pub(u),csrf:s.csrf,session_token:s.token},200,{'Set-Cookie':s.header});}
   case 'login':{csrf();let u=await DB.prepare(`SELECT * FROM users WHERE username=? COLLATE NOCASE`).bind(String(inp.username||'').trim()).first();
     if(!u||!await verifyPw(String(inp.password||''),u.password_hash))return err('invalid_login',401);
     u=await clearExpired(DB,u);if(effStatus(u)!=='active')return restrictedResp(u);
     if(inp.role&&inp.role!==u.role&&!(inp.role==='agent'&&u.role==='master'))return err('wrong_panel',403);
     const s=await newSess(u.id);return J({ok:true,user:pub(u),csrf:s.csrf,session_token:s.token},200,{'Set-Cookie':s.header});}
   case 'logout':{csrf();if(sess)await DB.prepare(`DELETE FROM sessions WHERE token=?`).bind(sess.token).run();
     return J({ok:true},200,{'Set-Cookie':'ngsess=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});}
   case 'me':{const u=await need();return J({ok:true,user:pub(u),turnover:u.role==='user'?await turnoverFor(DB,u.id):null,settings:{min_bet:await minBet(DB),turnover_ratio:Math.max(0,Math.min(10,+await setting(DB,'turnover_ratio','1')||0)),house_edge:+await setting(DB,'house_edge','30'),agent_commission:+await setting(DB,'agent_commission','5'),rates:RATES,promo_profit_share:+await setting(DB,'promo_profit_share','5')}});}
   case 'agents_list':{await need('user');const q='%'+String(url.searchParams.get('q')||inp.q||'').trim()+'%';
     const{results}=await DB.prepare(`SELECT id,uid,username,role,promo_code FROM users WHERE role IN('agent','master') AND is_blocked=0 AND (username LIKE ? OR promo_code LIKE ?) ORDER BY role DESC,username`).bind(q,q).all();return J({ok:true,agents:results.map(a=>({...a,role_label:roleLabel(a.role)}))});}
   case 'user_request':{csrf();const u=await need('user');const type=inp.type==='withdraw'?'withdraw':'deposit';const a=amt(inp.amount);if(!a)return err('bad_amount');
     {const rc=await remoteConfig(DB);if(rc.maintenance)return err('maintenance',503);if(type==='deposit'&&!rc.features.deposit)return err('deposit_closed',403);if(type==='withdraw'&&!rc.features.withdraw)return err('withdraw_closed',403);}const agentId=+inp.agent_id||u.parent_id||0;if(!agentId)return err('choose_agent');
     if(!await DB.prepare(`SELECT id FROM users WHERE id=? AND role IN('agent','master') AND is_blocked=0`).bind(agentId).first())return err('choose_agent');
     let method='Bangla QR',trxid=null,sender=null,payoutDetails=null;
     if(type==='deposit'){
       trxid=String(inp.trxid||'').trim().toUpperCase();
       sender=normSender(inp.sender);
       if(!/^[A-Z0-9-]{6,40}$/.test(trxid))return err('bad_trxid');
       if(!/^[0-9]{6,20}$/.test(sender))return err('bad_sender');
       if(await DB.prepare(`SELECT id FROM requests WHERE trxid=? AND status<>'rejected'`).bind(trxid).first())return err('trxid_already_used',409);
     }else{
       if(!await verifyPw(String(inp.password||''),u.password_hash))return err('wrong_password',401);
       if(u.balance<a)return err('insufficient_balance');
       const turnover=await turnoverFor(DB,u.id);
       if(!turnover.can_withdraw)return J({ok:false,error:'turnover_incomplete',turnover},403);
       const pay=parsePayout(inp);method=pay.method;sender=pay.account;payoutDetails=JSON.stringify(pay.details);
     }
     const r=await DB.prepare(`INSERT INTO requests(user_id,agent_id,type,amount,method,trxid,sender,payout_details) VALUES(?,?,?,?,?,?,?,?)`).bind(u.id,agentId,type,a,method,trxid,sender,payoutDetails).run();
     const rid=r.meta.last_row_id;
     if(type==='withdraw'){if(!await adjust(DB,u.id,-a,'withdraw_hold','req:'+rid+':'+method,agentId,rid)){await DB.prepare(`DELETE FROM requests WHERE id=?`).bind(rid).run();return err('insufficient_balance')}}
     else await adjust(DB,u.id,0,'deposit_request','req:'+rid+':'+trxid+':sender:'+sender,agentId,rid);
     const reqRow=await DB.prepare(`SELECT id,type,amount,method,status,created_at FROM requests WHERE id=?`).bind(rid).first();
     return J({ok:true,request_id:rid,status:'pending',method,request:reqRow,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first())});}
   case 'my_requests':{const u=await need();const{results}=await DB.prepare(`SELECT r.*,u.uid AS user_uid FROM requests r JOIN users u ON u.id=r.user_id WHERE r.user_id=? ORDER BY r.id DESC LIMIT 100`).bind(u.id).all();return J({ok:true,requests:results});}
   case 'my_ledger':{const u=await need();const{results}=await DB.prepare(`SELECT l.*,c.username AS counterparty,
     CASE WHEN l.kind IN('topup_to_user','deposit_to_agent') AND l.delta<0 THEN (SELECT c2.id FROM ledger c2 WHERE c2.user_id=l.counterparty_id AND c2.delta=-l.delta AND c2.ref=l.ref AND c2.kind IN('topup','master_deposit','admin_deposit') AND c2.id>l.id ORDER BY c2.id LIMIT 1) END AS reverse_target_id,
     (SELECT COALESCE(reversed_amount,0) FROM ledger t WHERE t.id=CASE WHEN l.kind IN('topup_to_user','deposit_to_agent') AND l.delta<0 THEN (SELECT c2.id FROM ledger c2 WHERE c2.user_id=l.counterparty_id AND c2.delta=-l.delta AND c2.ref=l.ref AND c2.kind IN('topup','master_deposit','admin_deposit') AND c2.id>l.id ORDER BY c2.id LIMIT 1) END) AS target_reversed
     FROM ledger l LEFT JOIN users c ON c.id=l.counterparty_id WHERE l.user_id=? ORDER BY l.id DESC LIMIT 300`).bind(u.id).all();
     for(const l of results){const rem=l.reverse_target_id?r2(Math.abs(l.delta)-(+l.target_reversed||0)):0;
       l.reverse_remaining=rem;l.can_reverse=!!(l.reverse_target_id&&rem>0.001&&(u.role==='agent'||u.role==='master'));}
     return J({ok:true,ledger:results});}
   case 'sync':{const u=await need();
     const reqWhere=u.role==='admin'?`1=1`:u.role==='user'?`r.user_id=${u.id}`:`r.agent_id=${u.id} OR r.user_id=${u.id}`;
     const ledWhere=u.role==='admin'?`1=1`:`l.user_id=${u.id}`;
     const reqs=(await DB.prepare(`SELECT r.*,u.username,u.uid AS user_uid,a.username AS agent_username,a.uid AS agent_uid FROM requests r JOIN users u ON u.id=r.user_id LEFT JOIN users a ON a.id=r.agent_id WHERE ${reqWhere} ORDER BY r.id DESC LIMIT 200`).all()).results;
     const led=(await DB.prepare(`SELECT l.*,u.username,c.username AS counterparty FROM ledger l JOIN users u ON u.id=l.user_id LEFT JOIN users c ON c.id=l.counterparty_id WHERE ${ledWhere} ORDER BY l.id DESC LIMIT 300`).all()).results;
     const sig=[u.balance,u.commission_balance,led[0]?.id||0,reqs.map(r=>r.id+':'+r.status).join(',')].join('|');
     return J({ok:true,user:pub(u),turnover:u.role==='user'?await turnoverFor(DB,u.id):null,requests:reqs,ledger:led,sync:sig+':'+(u.role==='user'?(await turnoverFor(DB,u.id)).remaining:''),server_time:new Date().toISOString()});}
   case 'bet_start':{csrf();const u=await need('user');if((await remoteConfig(DB)).maintenance)return err('maintenance',503);
     const stake=amt(inp.stake);if(!stake||stake>20000)return err('bad_amount');
     const minB=await minBet(DB);if(stake<minB)return J({ok:false,error:'below_min_bet',min_bet:minB},422);
     const game=clean(inp.game,40)||'game';const cref=clean(inp.client_ref,80);
     if(cref&&!/^[A-Za-z0-9_-]{8,80}$/.test(cref))return err('bad_client_ref');
     if(cref){const ex=await DB.prepare(`SELECT * FROM bets WHERE user_id=? AND client_ref=?`).bind(u.id,cref).first();
       if(ex)return J({ok:true,duplicate:true,bet_id:ex.id,game:ex.game,stake:+ex.stake,status:ex.status,expires_at:ex.expires_at,user:pub(u)});}
     const betId='bet_'+rand(16),now=Date.now(),exp=now+30*60*1000,edgeSnap=+await setting(DB,'house_edge','30');
     const res=await DB.batch([
       DB.prepare(`UPDATE users SET balance=ROUND(balance-?,2) WHERE id=? AND balance-?>=-0.001`).bind(stake,u.id,stake),
       DB.prepare(`INSERT INTO bets(id,user_id,game,stake,status,client_ref,created_at,expires_at,house_edge) SELECT ?,?,?,?,?,?,?,?,? WHERE (SELECT changes())>0`).bind(betId,u.id,game,stake,'open',cref||null,now,exp,edgeSnap),
       DB.prepare(`INSERT INTO ledger(user_id,delta,balance_after,kind,ref,wallet) SELECT ?,?,(SELECT balance FROM users WHERE id=?),'bet_stake',?,'balance' WHERE (SELECT changes())>0`).bind(u.id,-stake,u.id,'bet:'+betId+':'+game)]);
     if(!res[0].meta.changes)return err('insufficient_balance');
     return J({ok:true,bet_id:betId,game,stake,status:'open',min_bet:minB,house_edge:edgeSnap,expires_at:exp,cap_multiplier:betCap(game),user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first())});}
   case 'bet_settle':{csrf();const u=await need('user');
     const bet=await DB.prepare(`SELECT * FROM bets WHERE id=? AND user_id=?`).bind(clean(inp.bet_id,60),u.id).first();
     if(!bet)return err('bet_not_found',404);
     if(bet.status==='settled')return J({ok:true,duplicate:true,bet_id:bet.id,stake:+bet.stake,payout:+bet.payout,house_edge:bet.house_edge==null?+await setting(DB,'house_edge','30'):+bet.house_edge,user:pub(u)});
     if(bet.status!=='open')return err('bet_'+bet.status,409);
     if(Date.now()>bet.expires_at){await DB.prepare(`UPDATE bets SET status='expired' WHERE id=? AND status='open'`).bind(bet.id).run();return err('bet_expired',410);}
     let payout;
     if(inp.multiplier!==undefined){const m=+inp.multiplier;if(!isFinite(m)||m<0)return err('bad_payout');payout=Math.round(bet.stake*m*100)/100;}
     else{payout=Math.round(+inp.payout*100)/100;if(!isFinite(payout)||payout<0)return err('bad_payout');}
     const cap=Math.min(bet.stake*betCap(bet.game),1000000);
     if(payout>cap)return err('payout_over_cap',422);
     const claimR=await DB.prepare(`UPDATE bets SET status='settled',payout=?,settled_at=? WHERE id=? AND user_id=? AND status='open' AND expires_at>=?`).bind(payout,Date.now(),bet.id,u.id,Date.now()).run();
     if(!claimR.meta.changes){const b2=await DB.prepare(`SELECT * FROM bets WHERE id=?`).bind(bet.id).first();
       if(b2&&b2.status==='settled')return J({ok:true,duplicate:true,bet_id:bet.id,stake:+bet.stake,payout:+b2.payout,user:pub(u)});return err('bet_expired',410);}
     if(payout>0)await adjust(DB,u.id,payout,'bet_payout','bet:'+bet.id+':'+bet.game);
     const profit=Math.round((bet.stake-payout)*100)/100;let promoCommission=0;
     if(profit>0&&u.promo_agent_id){const pa=await DB.prepare(`SELECT * FROM users WHERE id=? AND role IN('agent','master') AND is_blocked=0`).bind(u.promo_agent_id).first();
       if(pa){promoCommission=Math.round(profit*+await setting(DB,'promo_profit_share','5'))/100;
         if(promoCommission>0)await adjust(DB,pa.id,promoCommission,'promo_commission','bet:'+bet.id+':game:'+bet.game+':user:'+u.id+':profit:'+profit,u.id,null,'commission');}}
     /* house_edge here is the bet-time snapshot, not the current setting:
        an Admin change mid-round must not rewrite this round's margin. */
     return J({ok:true,bet_id:bet.id,stake:+bet.stake,payout,promo_commission:promoCommission,house_edge:bet.house_edge==null?+await setting(DB,'house_edge','30'):+bet.house_edge,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first())});}
   case 'game_result':{csrf();const u=await need('user');if((await remoteConfig(DB)).maintenance)return err('maintenance',503);
     if(await setting(DB,'legacy_game_result','1')!=='1')return err('use_bet_start',410);
     const stake=amt(inp.stake);if(!stake||stake>20000)return err('bad_amount');
     const minB=await minBet(DB);if(stake<minB)return J({ok:false,error:'below_min_bet',min_bet:minB},422);
     const payout=Math.round(+inp.payout*100)/100;if(!isFinite(payout)||payout<0)return err('bad_payout');
     if(payout>Math.min(stake*betCap(inp.game),1000000))return err('payout_over_cap',422);
     const cref=clean(inp.client_ref,80);
     if(cref){if(!/^[A-Za-z0-9_-]{8,80}$/.test(cref))return err('bad_client_ref');
       if(await DB.prepare(`SELECT id FROM ledger WHERE user_id=? AND kind='game_stake' AND ref=?`).bind(u.id,'legacy:'+cref).first())
         return J({ok:true,duplicate:true,user:pub(u)});}
     if(u.balance<stake)return err('insufficient_balance');
     const edgeSnap=+await setting(DB,'house_edge','30');
     await DB.prepare(`INSERT INTO bets(id,user_id,game,stake,payout,status,client_ref,created_at,expires_at,settled_at,house_edge) VALUES(?,?,?,?,?,'settled',?,?,?,?,?)`).bind('bet_'+rand(16),u.id,clean(inp.game,40)||'game',stake,payout,cref||null,Date.now(),Date.now()+1800000,Date.now(),edgeSnap).run();
     if(!await adjust(DB,u.id,-stake,'game_stake',cref?'legacy:'+cref:String(inp.game||'')))return err('insufficient_balance');if(payout>0)await adjust(DB,u.id,payout,'game_payout',String(inp.game||''));
     const profit=Math.round((stake-payout)*100)/100;let promoCommission=0;
     if(profit>0&&u.promo_agent_id){const pa=await DB.prepare(`SELECT * FROM users WHERE id=? AND role IN('agent','master') AND is_blocked=0`).bind(u.promo_agent_id).first();
       if(pa){promoCommission=Math.round(profit*+await setting(DB,'promo_profit_share','5'))/100;
         if(promoCommission>0)await adjust(DB,pa.id,promoCommission,'promo_commission','game:'+String(inp.game||'')+':user:'+u.id+':profit:'+profit,u.id,null,'commission');}}
     return J({ok:true,promo_commission:promoCommission,house_edge:edgeSnap,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first())});}
   // AGENT
   case 'agent_create_user':{csrf();const a=await need('agent','master');
     let promoAgent=a.id;if(inp.promo_code){const pa=await DB.prepare(`SELECT id,username FROM users WHERE role IN('agent','master') AND is_blocked=0 AND (UPPER(username)=UPPER(?) OR UPPER(promo_code)=UPPER(?))`).bind(String(inp.promo_code).trim()).first();if(!pa)return err('promo_not_found');promoAgent=pa.id}
     const id=await createAccount(DB,inp.username,inp.password,'user',a.id,promoAgent);
     const row=await DB.prepare(`SELECT uid FROM users WHERE id=?`).bind(id).first();
     return J({ok:true,user_id:id,uid:fmtUid(row.uid),unique_id:fmtUid(row.uid)});}
   case 'agent_create_agent':{csrf();const a=await need('master');const id=await createAccount(DB,inp.username,inp.password,'agent',a.id);
     const row=await DB.prepare(`SELECT uid,promo_code FROM users WHERE id=?`).bind(id).first();
     return J({ok:true,agent_id:id,uid:fmtUid(row.uid),unique_id:fmtUid(row.uid),promo_code:row.promo_code});}
   case 'agent_hierarchy':{const a=await need('agent','master');
     const{results}=await DB.prepare(`WITH RECURSIVE tree(id,depth) AS(SELECT id,1 FROM users WHERE parent_id=? UNION ALL SELECT u.id,t.depth+1 FROM users u JOIN tree t ON u.parent_id=t.id)
       SELECT u.id,u.uid,u.username,u.role,u.parent_id,p.username AS parent,u.balance,u.commission_balance,u.promo_code,u.is_blocked,u.account_status,u.status_reason,u.status_until,u.created_at,t.depth FROM tree t JOIN users u ON u.id=t.id LEFT JOIN users p ON p.id=u.parent_id ORDER BY t.depth,u.role DESC,u.username`).bind(a.id).all();
     return J({ok:true,me:pub(a),team:results.map(t=>({...t,role_label:roleLabel(t.role)}))});}
   case 'agent_deposit_agent':{csrf();const a=await need('master');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     const target=await DB.prepare(`SELECT id,username FROM users WHERE id=? AND role='agent' AND parent_id=?`).bind(+inp.agent_id,a.id).first();if(!target)return err('agent_not_found',404);
     if(a.balance<aAmt)return err('insufficient_balance');
     if(!await transfer(DB,a.id,target.id,aAmt,'deposit_to_agent','master_deposit','master_topup:'+rand(8)))return err('insufficient_balance');
     return J({ok:true,username:target.username});}
   case 'agent_users':{const a=await need('agent','master');
     const{results}=await DB.prepare(`WITH RECURSIVE tree(id) AS(SELECT id FROM users WHERE parent_id=? UNION ALL SELECT u.id FROM users u JOIN tree t ON u.parent_id=t.id)
       SELECT u.id,u.uid,u.username,u.role,u.balance,u.is_blocked,u.account_status,u.status_reason,u.status_until,u.created_at,u.parent_id,p.username AS agent,
       (SELECT COALESCE(SUM(amount),0) FROM requests r WHERE r.user_id=u.id AND r.type='deposit' AND r.status='approved')+(SELECT COALESCE(SUM(CASE WHEN l.kind='topup_reverse' THEN l.delta WHEN l.delta>0 AND (l.kind='topup' OR (l.kind='deposit' AND l.request_id IS NULL)) THEN l.delta ELSE 0 END),0) FROM ledger l WHERE l.user_id=u.id) AS deposit_total,
       (SELECT COALESCE(SUM(stake),0) FROM bets b WHERE b.user_id=u.id AND b.status='settled') AS settled_bet
       FROM users u LEFT JOIN users p ON p.id=u.parent_id WHERE u.role='user' AND u.id IN(SELECT id FROM tree) ORDER BY u.id DESC`).bind(a.id).all();
     const ratio=Math.max(0,Math.min(10,+await setting(DB,'turnover_ratio','1')||0));
     return J({ok:true,users:results.map(u=>({...u,role_label:roleLabel(u.role),turnover:turnoverRow(ratio,u.deposit_total,u.settled_bet)}))});}
   case 'agent_requests':{const a=await need('agent','master');const{results}=await DB.prepare(`SELECT r.*,u.username,u.uid AS user_uid FROM requests r JOIN users u ON u.id=r.user_id WHERE r.agent_id=? ORDER BY r.id DESC LIMIT 200`).bind(a.id).all();return J({ok:true,requests:results});}
   case 'agent_decide':{csrf();const a=await need('agent','master');const r=await DB.prepare(`SELECT * FROM requests WHERE id=? AND agent_id=? AND status='pending'`).bind(+inp.request_id,a.id).first();
     if(!r)return err('request_not_found',404);const approve=!!inp.approve,aAmt=+r.amount;
     let commission=0;
     if(approve&&r.type==='deposit'&&a.balance<aAmt)return err('agent_insufficient_balance');
     if(approve&&r.type==='withdraw'){const turnover=await turnoverFor(DB,r.user_id);
       if(!turnover.can_withdraw)return J({ok:false,error:'turnover_incomplete',turnover},403);}
     if(!await claim(DB,r.id,approve?'approved':'rejected'))return err('request_not_found',404);
     if(approve&&r.type==='deposit'){
       if(!await transfer(DB,a.id,r.user_id,aAmt,'deposit_to_user','deposit','req:'+r.id+(r.trxid?':'+r.trxid:''),r.id)){
         await DB.prepare(`UPDATE requests SET status='pending',decided_at=NULL WHERE id=?`).bind(r.id).run();return err('agent_insufficient_balance');}}
     else if(approve&&r.type==='withdraw')await adjust(DB,a.id,aAmt,'withdraw_from_user','req:'+r.id,r.user_id,r.id);
     else if(!approve&&r.type==='withdraw')await adjust(DB,r.user_id,aAmt,'withdraw_refund','req:'+r.id,a.id,r.id);
     else if(!approve)await adjust(DB,r.user_id,0,'deposit_rejected','req:'+r.id,a.id,r.id);
     if(approve)commission=await creditCommission(DB,a,aAmt,r.type,'req:'+r.id);
     return J({ok:true,status:approve?'approved':'rejected',commission:approve?commission:0,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(a.id).first())});}
   case 'uid_lookup':{await need('agent','master','admin');const n=parseUid(inp.uid??inp.unique_id);if(!n)return err('bad_uid');
     let t=await DB.prepare(`SELECT * FROM users WHERE uid=? AND role='user'`).bind(n).first();if(t)t=await clearExpired(DB,t);
     if(!t)return err('user_not_found',404);
     return J({ok:true,uid:fmtUid(t.uid),username:t.username,blocked:effStatus(t)!=='active',...statusInfo(t)});}
   case 'topup_by_uid':{csrf();const a=await need('agent','master','admin');const aAmt=amt(inp.amount);
     if(!aAmt)return err('bad_amount');if(aAmt>1000000)return err('amount_too_large');
     const n=parseUid(inp.uid??inp.unique_id);if(!n)return err('bad_uid');
     const idem=clean(inp.idem,80);if(idem&&!/^[A-Za-z0-9_-]{8,80}$/.test(idem))return err('bad_idem');
     const t=await DB.prepare(`SELECT * FROM users WHERE uid=? AND role='user'`).bind(n).first();
     if(!t)return err('user_not_found',404);await clearExpired(DB,t);if(effStatus(t)!=='active')return restrictedResp(t);if(t.id===a.id)return err('bad_uid');
     const ref=idem?'topup:'+idem:'topup:'+rand(8);
     if(idem&&await DB.prepare(`SELECT id FROM ledger WHERE user_id=? AND kind IN('topup_to_user','admin_topup') AND ref=?`).bind(a.id,ref).first())
       return J({ok:true,duplicate:true,uid:fmtUid(t.uid),username:t.username,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(a.id).first())});
     if(a.role==='admin'){await adjust(DB,t.id,aAmt,'topup',ref,a.id);
       await adjust(DB,a.id,0,'admin_topup',ref,t.id);}
     else{if(a.balance<aAmt)return err('insufficient_balance');
       if(!await transfer(DB,a.id,t.id,aAmt,'topup_to_user','topup',ref))return err('insufficient_balance');}
     return J({ok:true,uid:fmtUid(t.uid),username:t.username,amount:aAmt,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(a.id).first())});}
   case 'agent_deposit_user':{csrf();const a=await need('agent','master');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     let t=null;const n=parseUid(inp.uid??inp.unique_id);
     if(n)t=await DB.prepare(`SELECT id,uid,username FROM users WHERE uid=? AND role='user'`).bind(n).first();
     else if(+inp.user_id)t=await DB.prepare(`SELECT id,uid,username FROM users WHERE id=? AND role='user'`).bind(+inp.user_id).first();
     if(!t)return err(n||inp.user_id?'user_not_found':'bad_uid',n||inp.user_id?404:422);
     if(a.balance<aAmt)return err('insufficient_balance');
     if(!await transfer(DB,a.id,t.id,aAmt,'topup_to_user','topup','topup:'+rand(8)))return err('insufficient_balance');
     return J({ok:true,uid:fmtUid(t.uid),username:t.username,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(a.id).first())});}
   case 'agent_block':{csrf();const a=await need('agent','master');if(+inp.user_id===a.id)return err('cannot_block_self',403);
     if(!(await descendants(DB,a.id)).includes(+inp.user_id))return err('forbidden',403);
     return setAccountStatus(DB,a,+inp.user_id,inp);}
   case 'agent_delete_user':{csrf();const a=await need('agent','master');const uid=+inp.user_id;
     if(!(await descendants(DB,a.id)).includes(uid))return err('forbidden',403);
     await DB.batch([DB.prepare(`DELETE FROM requests WHERE user_id=? OR agent_id=?`).bind(uid,uid),DB.prepare(`DELETE FROM ledger WHERE user_id=?`).bind(uid),
       DB.prepare(`UPDATE users SET parent_id=NULL WHERE parent_id=?`).bind(uid),DB.prepare(`UPDATE users SET promo_agent_id=NULL WHERE promo_agent_id=?`).bind(uid),DB.prepare(`DELETE FROM users WHERE id=? AND role<>'admin'`).bind(uid)]);
     return J({ok:true,deleted:true});}
   case 'agent_request_admin':{csrf();const a=await need('agent','master');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     const r=await DB.prepare(`INSERT INTO requests(user_id,agent_id,type,amount,method) VALUES(?,NULL,'deposit',?,'Bangla QR')`).bind(a.id,aAmt).run();
     await adjust(DB,a.id,0,'deposit_request','req:'+r.meta.last_row_id,null,r.meta.last_row_id);
     return J({ok:true,request_id:r.meta.last_row_id,status:'pending'});}
   // ADMIN
   case 'admin_create_agent':{csrf();await need('admin');const role=inp.role==='master'?'master':'agent';let parent=null;
     if(role==='agent'&&inp.parent_id){const m=await DB.prepare(`SELECT id FROM users WHERE id=? AND role='master'`).bind(+inp.parent_id).first();if(!m)return err('master_not_found',404);parent=m.id}
     const id=await createAccount(DB,inp.username,inp.password,role,parent);
     const row=await DB.prepare(`SELECT uid,promo_code FROM users WHERE id=?`).bind(id).first();
     return J({ok:true,agent_id:id,role,parent_id:parent,uid:fmtUid(row.uid),unique_id:fmtUid(row.uid),promo_code:row.promo_code});}
   case 'admin_agents':{await need('admin');
     const{results}=await DB.prepare(`SELECT u.id,u.uid,u.username,u.role,u.parent_id,p.username AS parent,u.balance,u.commission_balance,u.promo_code,u.is_blocked,u.account_status,u.status_reason,u.status_until,u.created_at,
       (SELECT COUNT(*) FROM users c WHERE c.parent_id=u.id AND c.role='agent') AS sub_agents,(SELECT COUNT(*) FROM users c WHERE c.parent_id=u.id AND c.role='user') AS direct_users
       FROM users u LEFT JOIN users p ON p.id=u.parent_id WHERE u.role IN('agent','master') ORDER BY u.role DESC,u.id DESC`).all();return J({ok:true,agents:results.map(a=>({...a,role_label:roleLabel(a.role)}))});}
   case 'admin_hierarchy':{await need('admin');
     const{results}=await DB.prepare(`SELECT u.id,u.uid,u.username,u.role,u.parent_id,p.username AS parent,u.balance,u.commission_balance,u.promo_code,u.promo_agent_id,pa.username AS promo_agent,u.is_blocked,u.account_status,u.status_reason,u.status_until,u.created_at FROM users u LEFT JOIN users p ON p.id=u.parent_id LEFT JOIN users pa ON pa.id=u.promo_agent_id WHERE u.role<>'admin' ORDER BY COALESCE(u.parent_id,0),u.role DESC,u.username`).all();results.forEach(r=>r.role_label=roleLabel(r.role));
     return J({ok:true,team:results});}
   case 'admin_users':{await need('admin');const{results}=await DB.prepare(`SELECT u.id,u.uid,u.username,u.role,u.parent_id,u.balance,u.commission_balance,u.promo_code,u.promo_agent_id,u.is_blocked,u.account_status,u.status_reason,u.status_until,u.created_at,p.username AS agent,pa.username AS promo_agent FROM users u LEFT JOIN users p ON p.id=u.parent_id LEFT JOIN users pa ON pa.id=u.promo_agent_id ORDER BY u.id DESC LIMIT 500`).all();return J({ok:true,users:results.map(u=>({...u,role_label:roleLabel(u.role)}))});}
   case 'admin_deposit_agent':{csrf();const ad=await need('admin');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     if(!await DB.prepare(`SELECT id FROM users WHERE id=? AND role IN('agent','master')`).bind(+inp.agent_id).first())return err('agent_not_found',404);
     await adjust(DB,+inp.agent_id,aAmt,'admin_deposit','admin_topup:'+rand(8),ad.id);return J({ok:true});}
   case 'admin_deposit_user':{csrf();const ad=await need('admin');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     const n=parseUid(inp.uid??inp.unique_id);
     const row=n?await DB.prepare(`SELECT id,uid,username FROM users WHERE uid=? AND role='user'`).bind(n).first()
       :(+inp.user_id?await DB.prepare(`SELECT id,uid,username FROM users WHERE id=? AND role='user'`).bind(+inp.user_id).first():null);
     if(!row)return err('user_not_found',404);
     await adjust(DB,row.id,aAmt,'topup','topup:'+rand(8),ad.id);
     return J({ok:true,uid:fmtUid(row.uid),username:row.username});}
   case 'admin_requests':{await need('admin');const{results}=await DB.prepare(`SELECT r.*,u.username,u.uid AS user_uid FROM requests r JOIN users u ON u.id=r.user_id WHERE r.agent_id IS NULL ORDER BY r.id DESC LIMIT 200`).all();return J({ok:true,requests:results});}
   case 'admin_decide':{csrf();await need('admin');const r=await DB.prepare(`SELECT * FROM requests WHERE id=? AND agent_id IS NULL AND status='pending'`).bind(+inp.request_id).first();
     if(!r)return err('request_not_found',404);const approve=!!inp.approve;
     if(!await claim(DB,r.id,approve?'approved':'rejected'))return err('request_not_found',404);
     if(approve)await adjust(DB,r.user_id,+r.amount,'admin_deposit','req:'+r.id,null,r.id);
     else await adjust(DB,r.user_id,0,'deposit_rejected','req:'+r.id,null,r.id);
     return J({ok:true,status:approve?'approved':'rejected'});}
   case 'admin_settings':{await need('admin');
     if(request.method==='POST'){csrf();
       if(inp.sms_token)await DB.prepare(`INSERT INTO settings(k,v) VALUES('sms_token',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(await sha(String(inp.sms_token))).run();
       if(inp.house_edge!==undefined){const v=Number(inp.house_edge);if(!Number.isFinite(v)||v<0||v>90)return err('bad_house_edge');
         await DB.batch([
           DB.prepare(`INSERT INTO settings(k,v) VALUES('house_edge',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(String(v)),
           DB.prepare(`INSERT INTO settings(k,v) VALUES('house_edge_updated_at',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(String(Date.now()))]);
         /* D1 readback verify: never report saved unless the stored value
            reads back exactly as set. */
         _setCache=null;const back=+await setting(DB,'house_edge','30');
         if(back!==v)return err('save_not_confirmed',500);}
       if(inp.min_bet!==undefined){const v=Number(inp.min_bet);if(!Number.isFinite(v)||v<0.5||v>20000)return err('bad_min_bet');
         const rv=Math.round(v*100)/100;
         await DB.prepare(`INSERT INTO settings(k,v) VALUES('min_bet',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(String(rv)).run();
         _setCache=null;if(await minBet(DB)!==rv)return err('save_not_confirmed',500);}
       if(inp.turnover_ratio!==undefined){const v=Number(inp.turnover_ratio);if(!Number.isFinite(v)||v<0||v>10)return err('bad_turnover_ratio');
         await DB.prepare(`INSERT INTO settings(k,v) VALUES('turnover_ratio',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(String(v)).run();
         _setCache=null;if(+await setting(DB,'turnover_ratio','1')!==v)return err('save_not_confirmed',500);}
       for(const k of['agent_commission','agent_deposit_commission','agent_withdraw_commission','master_deposit_commission','master_withdraw_commission','promo_profit_share'])if(inp[k]!==undefined)
         await DB.prepare(`INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(k,String(Math.max(0,Math.min(100,+inp[k])))).run();
       const put=async(k,v)=>DB.prepare(`INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(k,v).run();
       for(const k of['remote_banner_en','remote_banner_bn','remote_notice_en','remote_notice_bn','maintenance_msg_en','maintenance_msg_bn'])if(inp[k]!==undefined)await put(k,clean(inp[k],300));
       for(const k of['maintenance','feat_deposit','feat_withdraw','feat_registration'])if(inp[k]!==undefined)await put(k,inp[k]?'1':'0');
       if(inp.perf_mode!==undefined){if(!['auto','high','lite'].includes(inp.perf_mode))return err('bad_perf_mode');await put('perf_mode',inp.perf_mode);}
       if(inp.min_app_version!==undefined){const v=clean(inp.min_app_version,20);if(v&&!/^[0-9]+(\.[0-9]+){0,3}$/.test(v))return err('bad_version');await put('min_app_version',v);}
       if(inp.force_update_url!==undefined){const v=clean(inp.force_update_url,300);if(v&&!/^https:\/\//.test(v))return err('bad_url');await put('force_update_url',v);}
      if(inp.apps&&typeof inp.apps==='object'){
        /* Validate everything first so a bad field never half-saves. */
        const staged=[];
        for(const a of APP_KEYS){const c=inp.apps[a];if(!c||typeof c!=='object')continue;
          const cur={min:await setting(DB,`upd_${a}_min`),latest:await setting(DB,`upd_${a}_latest`)};
          const next={min:cur.min,latest:cur.latest};
          for(const f of['min_version','latest_version']){if(c[f]!==undefined){const v=clean(c[f],20);
            if(v&&!VER_RE.test(v))return err('bad_version');next[f==='min_version'?'min':'latest']=v;
            staged.push([`upd_${a}_${f==='min_version'?'min':'latest'}`,v]);}}
          if(next.min&&next.latest&&verCmp(next.latest,next.min)<0)return err('latest_below_min');
          if(c.download_url!==undefined){const v=clean(c.download_url,500);
            if(v&&!/^https:\/\/[^\s]+$/.test(v))return err('bad_url');staged.push([`upd_${a}_url`,v]);}
          if(c.force!==undefined)staged.push([`upd_${a}_force`,c.force?'1':'0']);
          for(const f of['changelog_en','changelog_bn'])if(c[f]!==undefined)
            staged.push([`upd_${a}_${f}`,String(c[f]||'').replace(/\r\n?/g,'\n').trim().slice(0,1000)]);
        }
        for(const[k,v]of staged)await put(k,v);
      }}
     _setCache=null;return J({ok:true,settings:{min_bet:await minBet(DB),min_bet_verified:request.method==='POST'&&inp.min_bet!==undefined?true:undefined,turnover_ratio:Math.max(0,Math.min(10,+await setting(DB,'turnover_ratio','1')||0)),turnover_ratio_verified:request.method==='POST'&&inp.turnover_ratio!==undefined?true:undefined,house_edge:+await setting(DB,'house_edge','30'),house_edge_updated_at:+await setting(DB,'house_edge_updated_at','0')||null,house_edge_verified:request.method==='POST'&&inp.house_edge!==undefined?true:undefined,agent_commission:+await setting(DB,'agent_commission','5'),rates:RATES,promo_profit_share:+await setting(DB,'promo_profit_share','5'),sms_token_set:await setting(DB,'sms_token')!=='',remote:await remoteConfig(DB)}});}
   case 'admin_block':{csrf();const ad=await need('admin');
     return setAccountStatus(DB,ad,+inp.user_id,inp);}
   case 'admin_delete_user':{csrf();const ad=await need('admin');const uid=+inp.user_id;if(uid===ad.id)return err('cannot_delete_self');
     await DB.batch([DB.prepare(`DELETE FROM requests WHERE user_id=? OR agent_id=?`).bind(uid,uid),DB.prepare(`DELETE FROM ledger WHERE user_id=?`).bind(uid),
       DB.prepare(`UPDATE users SET parent_id=NULL WHERE parent_id=?`).bind(uid),DB.prepare(`UPDATE users SET promo_agent_id=NULL WHERE promo_agent_id=?`).bind(uid),DB.prepare(`DELETE FROM users WHERE id=? AND role<>'admin'`).bind(uid)]);
     return J({ok:true,deleted:true});}
   case 'admin_user_balances':{await need('admin');const q=String(url.searchParams.get('q')||inp.q||'').trim();
     const{results}=await DB.prepare(`SELECT u.id,u.uid,u.username,u.role,u.balance,u.commission_balance,u.is_blocked,u.account_status,u.status_reason,u.status_until,u.created_at,p.username AS parent,
       (SELECT COALESCE(SUM(amount),0) FROM requests r WHERE r.user_id=u.id AND r.type='deposit' AND r.status='approved') AS total_deposit,
       (SELECT COALESCE(SUM(amount),0) FROM requests r WHERE r.user_id=u.id AND r.type='withdraw' AND r.status='approved') AS total_withdraw,
       (SELECT COALESCE(SUM(CASE WHEN l.kind='topup_reverse' THEN l.delta WHEN l.delta>0 AND (l.kind='topup' OR (l.kind='deposit' AND l.request_id IS NULL)) THEN l.delta ELSE 0 END),0) FROM ledger l WHERE l.user_id=u.id) AS topup_total,
       (SELECT COALESCE(SUM(stake),0) FROM bets b WHERE b.user_id=u.id) AS total_bet,
       (SELECT COALESCE(SUM(stake),0) FROM bets b WHERE b.user_id=u.id AND b.status='settled') AS settled_bet,
       (SELECT COALESCE(SUM(payout),0) FROM bets b WHERE b.user_id=u.id AND b.status='settled') AS total_win,
       (SELECT MAX(CAST(strftime('%s',created_at) AS INTEGER)*1000) FROM sessions ss WHERE ss.user_id=u.id) AS last_session,
       (SELECT MAX(created_at) FROM bets b WHERE b.user_id=u.id) AS last_bet
       FROM users u LEFT JOIN users p ON p.id=u.parent_id WHERE u.role<>'admin' ORDER BY u.balance DESC,u.id DESC LIMIT 1000`).all();
     const tRatio=Math.max(0,Math.min(10,+await setting(DB,'turnover_ratio','1')||0));
     const rows=results.map(u=>({turnover:turnoverRow(tRatio,(+u.total_deposit||0)+(+u.topup_total||0),u.settled_bet),id:u.id,uid:fmtUid(u.uid),username:u.username,role:u.role,role_label:roleLabel(u.role),parent:u.parent,balance:+u.balance,commission_balance:+u.commission_balance,total_deposit:+u.total_deposit,total_withdraw:+u.total_withdraw,total_bet:+u.total_bet,total_win:+u.total_win,status:effStatus(u),account_status:effStatus(u),status_reason:statusInfo(u).status_reason,status_until:statusInfo(u).status_until,last_active:Math.max(u.last_session||0,u.last_bet||0)||null,created_at:u.created_at}));
     const filtered=q?rows.filter(u=>u.username.toLowerCase().includes(q.toLowerCase())||(u.uid||'').includes(q.replace(/^0+/,''))||u.uid===q.padStart(5,'0')):rows;
     const sum=(a,k)=>Math.round(a.reduce((t,u)=>t+u[k],0)*100)/100;
     return J({ok:true,users:filtered,summary:{count:filtered.length,total_balance:sum(filtered,'balance'),total_commission:sum(filtered,'commission_balance'),user_balance:sum(filtered.filter(u=>u.role==='user'),'balance'),agent_balance:sum(filtered.filter(u=>u.role==='agent'),'balance'),master_balance:sum(filtered.filter(u=>u.role==='master'),'balance'),counts:{user:filtered.filter(u=>u.role==='user').length,agent:filtered.filter(u=>u.role==='agent').length,master:filtered.filter(u=>u.role==='master').length}},server_time:Date.now()});}
   case 'admin_live_activity':{await need('admin');const now=Date.now();
     const{results}=await DB.prepare(`SELECT b.id,b.game,b.stake,b.payout,b.status,b.house_edge,b.created_at,b.settled_at,u.uid,u.username,u.role,u.balance FROM bets b JOIN users u ON u.id=b.user_id ORDER BY b.created_at DESC LIMIT 60`).all();
     const active=results.filter(b=>b.status==='open'&&b.created_at>now-1800000);
     const sess=await DB.prepare(`SELECT COUNT(DISTINCT user_id) v FROM sessions WHERE user_id IS NOT NULL`).first();
     const mask=n=>{n=String(n||'');return n.length<=2?n+'***':n.slice(0,2)+'***'+n.slice(-1)};
     const map=b=>({id:b.id,uid:fmtUid(b.uid),username:mask(b.username),role:b.role,role_label:roleLabel(b.role),game:b.game,stake:+b.stake,payout:b.payout==null?null:+b.payout,multiplier:b.payout==null||!b.stake?null:Math.round(b.payout/b.stake*100)/100,net:b.payout==null?null:Math.round((b.payout-b.stake)*100)/100,result:b.status!=='settled'?b.status:(b.payout>b.stake?'win':b.payout>0?'partial':'loss'),status:b.status,house_edge:b.house_edge,balance:+b.balance,time:b.settled_at||b.created_at});
     return J({ok:true,house_edge:+await setting(DB,'house_edge','30'),active_count:active.length,active_players:new Set(active.map(b=>b.uid)).size,online_sessions:sess.v,active:active.map(map),recent:results.map(map),server_time:now});}
   case 'admin_ledger':{await need('admin');const{results}=await DB.prepare(`SELECT l.*,u.username,u.role AS user_role,c.username AS counterparty,
     CASE WHEN l.kind IN('topup','admin_deposit','master_deposit') AND l.delta>0 THEN l.id
          WHEN l.kind='admin_topup' THEN (SELECT c2.id FROM ledger c2 WHERE c2.user_id=l.counterparty_id AND c2.kind='topup' AND c2.ref=l.ref AND c2.id<l.id ORDER BY c2.id DESC LIMIT 1)
          WHEN l.kind IN('topup_to_user','deposit_to_agent') AND l.delta<0 THEN (SELECT c2.id FROM ledger c2 WHERE c2.user_id=l.counterparty_id AND c2.delta=-l.delta AND c2.ref=l.ref AND c2.kind IN('topup','master_deposit','admin_deposit') AND c2.id>l.id ORDER BY c2.id LIMIT 1) END AS reverse_target_id
     FROM ledger l JOIN users u ON u.id=l.user_id LEFT JOIN users c ON c.id=l.counterparty_id ORDER BY l.id DESC LIMIT 500`).all();
     const seen=new Set();
     for(const l of results){let rem=0;
       if(l.reverse_target_id){const t=results.find(x=>x.id===l.reverse_target_id);
         rem=r2((t?+t.delta:Math.abs(l.delta))-(t?(+t.reversed_amount||0):0));}
       /* One Reverse button per original topup, on its credit row when present. */
       l.reverse_remaining=rem;l.can_reverse=!!(l.reverse_target_id&&rem>0.001&&!seen.has(l.reverse_target_id));
       if(l.can_reverse)seen.add(l.reverse_target_id);}
     return J({ok:true,ledger:results});}
   case 'admin_stats':{await need('admin');const q=async s=>(await DB.prepare(s).first()).v;
     return J({ok:true,stats:{masters:await q(`SELECT COUNT(*) v FROM users WHERE role='master'`),agents:await q(`SELECT COUNT(*) v FROM users WHERE role='agent'`),users:await q(`SELECT COUNT(*) v FROM users WHERE role='user'`),
       user_balance:await q(`SELECT COALESCE(SUM(balance),0) v FROM users WHERE role='user'`),agent_balance:await q(`SELECT COALESCE(SUM(balance),0) v FROM users WHERE role IN('agent','master')`),
       pending_requests:await q(`SELECT COUNT(*) v FROM requests WHERE status='pending'`)}});}
   case 'reverse_topup':{csrf();const actor=await need('agent','master','admin');
     const reason=clean(inp.reason,300);if(!reason)return err('reason_required');
     const lid=+inp.ledger_id;if(!lid)return err('bad_ledger');
     const idem=clean(inp.idem,80)||('rev'+rand(8));
     if(!/^[A-Za-z0-9_-]{8,80}$/.test(idem))return err('bad_idem');
     const dup=await DB.prepare(`SELECT * FROM topup_reversals WHERE idem=?`).bind(idem).first();
     if(dup)return J({ok:true,duplicate:true,amount:+dup.amount,original_ledger_id:dup.original_ledger_id});
     /* Resolve the canonical credit row from any paired ledger row. */
     let orig=await DB.prepare(`SELECT * FROM ledger WHERE id=?`).bind(lid).first();
     if(!orig)return err('ledger_not_found',404);
     if(orig.kind==='admin_topup')
       orig=await DB.prepare(`SELECT * FROM ledger WHERE user_id=? AND kind='topup' AND ref=? AND id<? ORDER BY id DESC LIMIT 1`).bind(orig.counterparty_id,orig.ref,orig.id).first();
     else if(['topup_to_user','deposit_to_agent'].includes(orig.kind)&&orig.delta<0)
       orig=await DB.prepare(`SELECT * FROM ledger WHERE user_id=? AND delta=? AND ref=? AND kind IN('topup','master_deposit','admin_deposit') AND id>? ORDER BY id LIMIT 1`).bind(orig.counterparty_id,-orig.delta,orig.ref,orig.id).first();
     if(!orig||!['topup','admin_deposit','master_deposit'].includes(orig.kind)||!(orig.delta>0))return err('not_reversible');
     const recipient=await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(orig.user_id).first();
     if(!recipient)return err('user_not_found',404);
     let senderId=orig.counterparty_id||null;
     if(!senderId){const ad=await DB.prepare(`SELECT id FROM users WHERE role='admin' ORDER BY id LIMIT 1`).first();senderId=ad?ad.id:null;}
     const sender=senderId?await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(senderId).first():null;
     if(actor.role!=='admin'&&actor.id!==senderId)return err('forbidden',403);
     const remaining=r2(orig.delta-(+orig.reversed_amount||0));
     if(remaining<=0.001)return err('already_reversed',409);
     let aAmt=inp.amount===undefined||inp.amount===null||inp.amount===''?remaining:amt(inp.amount);
     if(!aAmt)return err('bad_amount');
     if(aAmt>remaining+0.001)return J({ok:false,error:'amount_exceeds_remaining',remaining},422);
     if(inp.partial)aAmt=r2(Math.min(aAmt,+recipient.balance));
     if(aAmt<=0.001)return J({ok:false,error:'insufficient_for_reverse',available:r2(+recipient.balance),remaining,partial_available:r2(Math.min(remaining,+recipient.balance))},409);
     if(+recipient.balance<aAmt-0.001)
       return J({ok:false,error:'insufficient_for_reverse',available:r2(+recipient.balance),remaining,partial_available:r2(Math.min(remaining,+recipient.balance))},409);
     /* Audit row first (unique idem blocks double-click), then atomic claim
        on the original row, then conditional deduct. Any failure rolls the
        claim/audit back so nothing half-applies. */
     try{await DB.prepare(`INSERT INTO topup_reversals(original_ledger_id,actor_id,sender_id,recipient_id,amount,reason,idem) VALUES(?,?,?,?,?,?,?)`)
       .bind(orig.id,actor.id,senderId,recipient.id,aAmt,reason,idem).run();}
     catch(e){const d2=await DB.prepare(`SELECT * FROM topup_reversals WHERE idem=?`).bind(idem).first();
       if(d2)return J({ok:true,duplicate:true,amount:+d2.amount,original_ledger_id:d2.original_ledger_id});throw e;}
     const claimR=await DB.prepare(`UPDATE ledger SET reversed_amount=ROUND(COALESCE(reversed_amount,0)+?,2) WHERE id=? AND COALESCE(reversed_amount,0)+?<=delta+0.001`).bind(aAmt,orig.id,aAmt).run();
     if(!claimR.meta.changes){await DB.prepare(`DELETE FROM topup_reversals WHERE idem=?`).bind(idem).run();return err('already_reversed',409);}
     const ref='reverse:'+orig.id+':'+idem;
     if(!await adjust(DB,recipient.id,-aAmt,'topup_reverse',ref,actor.id)){
       await DB.batch([DB.prepare(`UPDATE ledger SET reversed_amount=ROUND(reversed_amount-?,2) WHERE id=?`).bind(aAmt,orig.id),
         DB.prepare(`DELETE FROM topup_reversals WHERE idem=?`).bind(idem)]);
       const fresh=await DB.prepare(`SELECT balance FROM users WHERE id=?`).bind(recipient.id).first();
       return J({ok:false,error:'insufficient_for_reverse',available:r2(+fresh.balance),remaining,partial_available:r2(Math.min(remaining,+fresh.balance))},409);}
     if(sender&&sender.role!=='admin')await adjust(DB,sender.id,aAmt,'topup_reverse_refund',ref,recipient.id);
     else if(sender)await adjust(DB,sender.id,0,'admin_topup_reverse',ref,recipient.id);
     const left=r2(remaining-aAmt);
     return J({ok:true,reversed:aAmt,remaining:left,partial:left>0.001,recipient:recipient.username,recipient_balance:r2(+recipient.balance-aAmt),
       refunded_to:sender&&sender.role!=='admin'?sender.username:null,reason,original_ledger_id:orig.id,
       user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(actor.id).first())});}
   case 'sms_webhook':{const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'')||inp.token||'';
     const stored=await setting(DB,'sms_token');if(!stored||await sha(String(token))!==stored)return err('bad_token',401);
     const rawMethod=String(inp.method||'Bangla QR');const method=/bangla\s*qr|bangqr|tally\s*pay/i.test(rawMethod)?'Bangla QR':rawMethod;const aAmt=Math.round(+inp.amount*100)/100,trxid=String(inp.trxid||'').trim().toUpperCase(),sender=normSender(inp.sender)||null;
     if(!trxid||!(aAmt>0))return err('bad_payload');
     const eh=await sha(`${method}|${trxid}|${aAmt.toFixed(2)}|${sender||''}`);
     const prev=await DB.prepare(`SELECT * FROM sms_events WHERE event_hash=? OR trxid=? LIMIT 1`).bind(eh,trxid).first();
     if(prev&&prev.result==='approved')return J({ok:true,duplicate:true,result:prev.result,request_id:prev.request_id});
     const cand=(await DB.prepare(`SELECT * FROM requests WHERE trxid=? AND type='deposit' AND status='pending' AND amount=? ORDER BY id LIMIT 10`).bind(trxid,aAmt).all()).results;
     const r=cand.find(x=>!x.sender||!sender||normSender(x.sender)===sender)||null;
     if(!r){if(!prev)await DB.prepare(`INSERT INTO sms_events(event_hash,trxid,method,amount,sender,result) VALUES(?,?,?,?,?,'unmatched')`).bind(eh,trxid,method,aAmt,sender).run();
       return J({ok:true,matched:false,result:cand.length?'sender_mismatch':'unmatched'});}
     let commission=0,ag=null;
     if(r.agent_id){ag=await DB.prepare(`SELECT id,balance,role FROM users WHERE id=?`).bind(r.agent_id).first();
       if(!ag||ag.balance<aAmt)return J({ok:true,matched:true,result:'agent_insufficient',request_id:r.id});}
     if(!await claim(DB,r.id,'approved'))return J({ok:true,duplicate:true,result:'approved',request_id:r.id});
     if(r.agent_id){
       if(!await transfer(DB,r.agent_id,r.user_id,aAmt,'deposit_to_user','deposit','sms:req:'+r.id+':'+trxid,r.id)){
         await DB.prepare(`UPDATE requests SET status='pending',decided_at=NULL WHERE id=?`).bind(r.id).run();
         return J({ok:true,matched:true,result:'agent_insufficient',request_id:r.id});}
       commission=await creditCommission(DB,ag,aAmt,'deposit','sms:req:'+r.id+':'+trxid);}
     else await adjust(DB,r.user_id,aAmt,'deposit','sms:req:'+r.id+':'+trxid,null,r.id);
     await DB.prepare(`UPDATE requests SET sender=COALESCE(sender,?) WHERE id=?`).bind(sender,r.id).run();
     if(prev)await DB.prepare(`UPDATE sms_events SET event_hash=?,method=?,amount=?,sender=?,request_id=?,result='approved' WHERE id=?`).bind(eh,method,aAmt,sender,r.id,prev.id).run();
     else await DB.prepare(`INSERT INTO sms_events(event_hash,trxid,method,amount,sender,request_id,result) VALUES(?,?,?,?,?,?,'approved')`).bind(eh,trxid,method,aAmt,sender,r.id).run();
     return J({ok:true,matched:true,result:'approved',request_id:r.id,commission});}
   default:return err('unknown_action',404);
  }
 }catch(e){ if(e&&e.__resp)return e.__resp; if(Array.isArray(e))return err(e[0],e[1]);
   if(!_retried&&/no such table/i.test(String(e&&e.message||e))){_ensureFailAt=0;await ensure(DB);return handle(ctx,true);}
   return err('server_error:'+e.message,500); }
}

export async function onRequest(ctx){
 const origin=ctx.request.headers.get('origin')||'';
 const allowed=origin==='https://appassets.androidplatform.net';
 const cors=allowed?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type,X-CSRF-Token,X-Session-Token','Vary':'Origin'}:{};
 if(ctx.request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 let res;
 try{res=await handle(ctx);}
 catch(e){
  /* Fresh DB: hot actions skipped migration, tables not created yet.
     Run ensure once and retry instead of failing the first poll. */
  if(/no such table/i.test(String(e&&e.message||e))&&ctx.env.DB){
   _ensureFailAt=0;await ensure(ctx.env.DB);
   try{res=await handle(ctx);}catch(e2){res=err('server_error:'+(e2&&e2.message||e2),500);}
  }else res=err('server_error:'+(e&&e.message||e),500);
 }
 if(!allowed)return res;
 const h=new Headers(res.headers); for(const k in cors)h.set(k,cors[k]);
 const sc=h.get('set-cookie'); if(sc)h.set('set-cookie',sc.replace('SameSite=Lax','SameSite=None'));
 return new Response(res.body,{status:res.status,headers:h});
}
