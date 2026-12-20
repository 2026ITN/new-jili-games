// Cloudflare Pages Function: /api?action=...  D1 binding: DB
const J=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json',...h}});
const err=(e,s=422)=>J({ok:false,error:e},s);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const rand=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
async function hashPw(pw,salt=rand(16)){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},k,256);return salt+'$'+hex(b)}
async function verifyPw(pw,stored){if(!stored?.includes('$'))return false;return await hashPw(pw,stored.split('$')[0])===stored}
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const pub=u=>({id:u.id,username:u.username,role:u.role,parent_id:u.parent_id||null,unique_id:'NG-'+String(u.id).padStart(6,'0'),balance:+u.balance,commission_balance:+u.commission_balance});
const amt=v=>{const a=Math.round(+v*100)/100;return a>0?a:null};

async function ensure(DB){
 await DB.batch([
  DB.prepare(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'user',parent_id INTEGER,balance REAL NOT NULL DEFAULT 0,commission_balance REAL NOT NULL DEFAULT 0,is_blocked INTEGER NOT NULL DEFAULT 0,created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,agent_id INTEGER,type TEXT NOT NULL,amount REAL NOT NULL,method TEXT DEFAULT 'Bangla QR',trxid TEXT,sender TEXT,status TEXT DEFAULT 'pending',created_at TEXT DEFAULT CURRENT_TIMESTAMP,decided_at TEXT)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,delta REAL NOT NULL,balance_after REAL NOT NULL,kind TEXT NOT NULL,ref TEXT DEFAULT '',created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT NOT NULL)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER,csrf TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`CREATE TABLE IF NOT EXISTS sms_events(id INTEGER PRIMARY KEY AUTOINCREMENT,event_hash TEXT UNIQUE,trxid TEXT,method TEXT,amount REAL,sender TEXT,request_id INTEGER,result TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)`),
  DB.prepare(`INSERT OR IGNORE INTO settings(k,v) VALUES('house_edge','30'),('agent_commission','5')`)
 ]);
 const admin=await DB.prepare(`SELECT id FROM users WHERE role='admin'`).first();
 if(!admin)await DB.prepare(`INSERT INTO users(username,password_hash,role) VALUES('admin',?,'admin')`).bind(await hashPw('admin123')).run();
}
async function setting(DB,k,d=''){const r=await DB.prepare(`SELECT v FROM settings WHERE k=?`).bind(k).first();return r?r.v:d}
async function adjust(DB,uid,delta,kind,ref=''){
 await DB.prepare(`UPDATE users SET balance=balance+? WHERE id=?`).bind(delta,uid).run();
 const u=await DB.prepare(`SELECT balance FROM users WHERE id=?`).bind(uid).first();
 await DB.prepare(`INSERT INTO ledger(user_id,delta,balance_after,kind,ref) VALUES(?,?,?,?,?)`).bind(uid,delta,u.balance,kind,ref).run();
}
async function createAccount(DB,username,password,role,parent){
 username=String(username||'').trim();
 if(!/^[A-Za-z0-9_.-]{3,60}$/.test(username))throw['bad_username',422];
 if(String(password||'').length<6)throw['password_too_short',422];
 if(await DB.prepare(`SELECT id FROM users WHERE username=?`).bind(username).first())throw['username_taken',409];
 const r=await DB.prepare(`INSERT INTO users(username,password_hash,role,parent_id) VALUES(?,?,?,?)`).bind(username,await hashPw(password),role,parent).run();
 return r.meta.last_row_id;
}

export async function onRequest({request,env}){
 const DB=env.DB; if(!DB)return err('db_binding_missing',503);
 await ensure(DB);
 const url=new URL(request.url),action=url.searchParams.get('action')||'';
 let inp={}; if(request.method==='POST'){try{inp=await request.json()}catch{}}
 const cookies=Object.fromEntries((request.headers.get('cookie')||'').split(';').map(s=>s.trim().split('=').map(decodeURIComponent)).filter(x=>x[0]));
 let sess=cookies.ngsess?await DB.prepare(`SELECT * FROM sessions WHERE token=?`).bind(cookies.ngsess).first():null;
 const me=async()=>{if(!sess?.user_id)return null;const u=await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(sess.user_id).first();return u&&!u.is_blocked?u:null};
 const need=async(...roles)=>{const u=await me();if(!u)throw['login_required',401];if(roles.length&&!roles.includes(u.role))throw['forbidden',403];return u};
 const csrf=()=>{if(!sess||(inp.csrf||request.headers.get('x-csrf-token'))!==sess.csrf)throw['bad_csrf',403]};
 const newSess=async(uid)=>{const token=rand(32),c=rand(32);await DB.prepare(`INSERT INTO sessions(token,user_id,csrf) VALUES(?,?,?)`).bind(token,uid,c).run();return{token,csrf:c,header:`ngsess=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`}};
 try{
  switch(action){
   case 'csrf':{ if(sess)return J({ok:true,csrf:sess.csrf}); const s=await newSess(null); return J({ok:true,csrf:s.csrf},200,{'Set-Cookie':s.header}); }
   case 'public_settings': return J({ok:true,house_edge:+await setting(DB,'house_edge','5')});
   case 'register':{csrf();let parent=null;if(inp.agent){const a=await DB.prepare(`SELECT id FROM users WHERE username=? AND role='agent' AND is_blocked=0`).bind(inp.agent).first();if(!a)return err('agent_not_found');parent=a.id}
     const id=await createAccount(DB,inp.username,inp.password,'user',parent);const s=await newSess(id);const u=await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(id).first();
     return J({ok:true,user:pub(u),csrf:s.csrf},200,{'Set-Cookie':s.header});}
   case 'login':{csrf();const u=await DB.prepare(`SELECT * FROM users WHERE username=?`).bind(String(inp.username||'').trim()).first();
     if(!u||u.is_blocked||!await verifyPw(String(inp.password||''),u.password_hash))return err('invalid_login',401);
     if(inp.role&&inp.role!==u.role)return err('wrong_panel',403);
     const s=await newSess(u.id);return J({ok:true,user:pub(u),csrf:s.csrf},200,{'Set-Cookie':s.header});}
   case 'logout':{csrf();if(sess)await DB.prepare(`DELETE FROM sessions WHERE token=?`).bind(sess.token).run();
     return J({ok:true},200,{'Set-Cookie':'ngsess=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});}
   case 'me':{const u=await need();return J({ok:true,user:pub(u),settings:{house_edge:+await setting(DB,'house_edge','5'),agent_commission:+await setting(DB,'agent_commission','5')}});}
   case 'agents_list':{await need('user');const{results}=await DB.prepare(`SELECT id,username FROM users WHERE role='agent' AND is_blocked=0 ORDER BY username`).all();return J({ok:true,agents:results});}
   case 'user_request':{csrf();const u=await need('user');const type=inp.type==='withdraw'?'withdraw':'deposit';const a=amt(inp.amount);if(!a)return err('bad_amount');
     const agentId=u.parent_id||+inp.agent_id||0;if(!agentId)return err('choose_agent');
     const trxid=String(inp.trxid||'').trim().toUpperCase()||null;
     if(type==='deposit'&&trxid&&await DB.prepare(`SELECT id FROM requests WHERE trxid=? AND status<>'rejected'`).bind(trxid).first())return err('trxid_already_used',409);
     if(type==='withdraw'){if(u.balance<a)return err('insufficient_balance');await adjust(DB,u.id,-a,'withdraw_hold');}
     const r=await DB.prepare(`INSERT INTO requests(user_id,agent_id,type,amount,method,trxid,sender) VALUES(?,?,?,?,?,?,?)`).bind(u.id,agentId,type,a,'Bangla QR',trxid,String(inp.sender||'').trim()||null).run();
     return J({ok:true,request_id:r.meta.last_row_id,status:'pending',method:'Bangla QR'});}
   case 'my_requests':{const u=await need();const{results}=await DB.prepare(`SELECT * FROM requests WHERE user_id=? ORDER BY id DESC LIMIT 100`).bind(u.id).all();return J({ok:true,requests:results});}
   case 'my_ledger':{const u=await need();const{results}=await DB.prepare(`SELECT * FROM ledger WHERE user_id=? ORDER BY id DESC LIMIT 200`).bind(u.id).all();return J({ok:true,ledger:results});}
   case 'game_result':{csrf();const u=await need('user');const stake=amt(inp.stake);if(!stake)return err('bad_amount');
     const payout=Math.max(0,Math.round(+inp.payout*100)/100||0);if(u.balance<stake)return err('insufficient_balance');
     await adjust(DB,u.id,-stake,'game_stake',String(inp.game||''));if(payout>0)await adjust(DB,u.id,payout,'game_payout',String(inp.game||''));
     return J({ok:true,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first())});}
   // AGENT
   case 'agent_create_user':{csrf();const a=await need('agent');const id=await createAccount(DB,inp.username,inp.password,'user',a.id);
     return J({ok:true,user_id:id,unique_id:'NG-'+String(id).padStart(6,'0')});}
   case 'agent_users':{const a=await need('agent');const{results}=await DB.prepare(`SELECT id,username,balance,is_blocked,created_at FROM users WHERE parent_id=? AND role='user' ORDER BY id DESC`).bind(a.id).all();return J({ok:true,users:results});}
   case 'agent_requests':{const a=await need('agent');const{results}=await DB.prepare(`SELECT r.*,u.username FROM requests r JOIN users u ON u.id=r.user_id WHERE r.agent_id=? ORDER BY r.id DESC LIMIT 200`).bind(a.id).all();return J({ok:true,requests:results});}
   case 'agent_decide':{csrf();const a=await need('agent');const r=await DB.prepare(`SELECT * FROM requests WHERE id=? AND agent_id=? AND status='pending'`).bind(+inp.request_id,a.id).first();
     if(!r)return err('request_not_found',404);const approve=!!inp.approve,aAmt=+r.amount;
     const commission=Math.round(aAmt*+await setting(DB,'agent_commission','5'))/100;
     if(approve&&r.type==='deposit'){const ag=await DB.prepare(`SELECT balance FROM users WHERE id=?`).bind(a.id).first();if(ag.balance<aAmt)return err('agent_insufficient_balance');
       await adjust(DB,a.id,-aAmt,'deposit_to_user','req:'+r.id);await adjust(DB,r.user_id,aAmt,'deposit','req:'+r.id);}
     else if(approve&&r.type==='withdraw')await adjust(DB,a.id,aAmt,'withdraw_from_user','req:'+r.id);
     else if(!approve&&r.type==='withdraw')await adjust(DB,r.user_id,aAmt,'withdraw_refund','req:'+r.id);
     if(approve&&commission>0){await DB.prepare(`UPDATE users SET commission_balance=commission_balance+? WHERE id=?`).bind(commission,a.id).run();
       await DB.prepare(`INSERT INTO ledger(user_id,delta,balance_after,kind,ref) VALUES(?,0,(SELECT balance FROM users WHERE id=?),'commission',?)`).bind(a.id,a.id,'req:'+r.id+':'+commission).run();}
     await DB.prepare(`UPDATE requests SET status=?,decided_at=CURRENT_TIMESTAMP WHERE id=?`).bind(approve?'approved':'rejected',r.id).run();
     return J({ok:true,status:approve?'approved':'rejected',commission:approve?commission:0});}
   case 'agent_deposit_user':{csrf();const a=await need('agent');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     const uid=parseInt(String(inp.unique_id||inp.user_id||'').replace(/\D/g,''),10);if(!uid)return err('bad_unique_id');
     if(!await DB.prepare(`SELECT id FROM users WHERE id=? AND role='user'`).bind(uid).first())return err('user_not_found',404);
     if(a.balance<aAmt)return err('insufficient_balance');
     await adjust(DB,a.id,-aAmt,'deposit_to_user');await adjust(DB,uid,aAmt,'deposit');
     return J({ok:true,user:pub(await DB.prepare(`SELECT * FROM users WHERE id=?`).bind(a.id).first())});}
   case 'agent_block':{csrf();await need('agent');await DB.prepare(`UPDATE users SET is_blocked=? WHERE id=? AND role='user'`).bind(inp.blocked?1:0,+inp.user_id).run();return J({ok:true,blocked:!!inp.blocked});}
   case 'agent_delete_user':{csrf();await need('agent');const uid=+inp.user_id;
     await DB.batch([DB.prepare(`DELETE FROM requests WHERE user_id=?`).bind(uid),DB.prepare(`DELETE FROM ledger WHERE user_id=?`).bind(uid),DB.prepare(`DELETE FROM users WHERE id=? AND role='user'`).bind(uid)]);
     return J({ok:true,deleted:true});}
   case 'agent_request_admin':{csrf();const a=await need('agent');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     const r=await DB.prepare(`INSERT INTO requests(user_id,agent_id,type,amount,method) VALUES(?,NULL,'deposit',?,'Bangla QR')`).bind(a.id,aAmt).run();
     return J({ok:true,request_id:r.meta.last_row_id,status:'pending'});}
   // ADMIN
   case 'admin_create_agent':{csrf();await need('admin');const id=await createAccount(DB,inp.username,inp.password,'agent',null);
     return J({ok:true,agent_id:id,unique_id:'NG-'+String(id).padStart(6,'0')});}
   case 'admin_agents':{await need('admin');const{results}=await DB.prepare(`SELECT id,username,balance,commission_balance,is_blocked,created_at FROM users WHERE role='agent' ORDER BY id DESC`).all();return J({ok:true,agents:results});}
   case 'admin_users':{await need('admin');const{results}=await DB.prepare(`SELECT u.id,u.username,u.role,u.balance,u.is_blocked,u.created_at,p.username AS agent FROM users u LEFT JOIN users p ON p.id=u.parent_id ORDER BY u.id DESC LIMIT 500`).all();return J({ok:true,users:results});}
   case 'admin_deposit_agent':{csrf();await need('admin');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     if(!await DB.prepare(`SELECT id FROM users WHERE id=? AND role='agent'`).bind(+inp.agent_id).first())return err('agent_not_found',404);
     await adjust(DB,+inp.agent_id,aAmt,'admin_deposit');return J({ok:true});}
   case 'admin_deposit_user':{csrf();await need('admin');const aAmt=amt(inp.amount);if(!aAmt)return err('bad_amount');
     const uid=+inp.user_id||parseInt(String(inp.unique_id||'').replace(/\D/g,''),10);
     const row=await DB.prepare(`SELECT id,username FROM users WHERE id=? AND role='user'`).bind(uid).first();if(!row)return err('user_not_found',404);
     await adjust(DB,uid,aAmt,'deposit_to_user','admin');return J({ok:true,username:row.username});}
   case 'admin_requests':{await need('admin');const{results}=await DB.prepare(`SELECT r.*,u.username FROM requests r JOIN users u ON u.id=r.user_id WHERE r.agent_id IS NULL ORDER BY r.id DESC LIMIT 200`).all();return J({ok:true,requests:results});}
   case 'admin_decide':{csrf();await need('admin');const r=await DB.prepare(`SELECT * FROM requests WHERE id=? AND agent_id IS NULL AND status='pending'`).bind(+inp.request_id).first();
     if(!r)return err('request_not_found',404);const approve=!!inp.approve;
     if(approve)await adjust(DB,r.user_id,+r.amount,'admin_deposit','req:'+r.id);
     await DB.prepare(`UPDATE requests SET status=?,decided_at=CURRENT_TIMESTAMP WHERE id=?`).bind(approve?'approved':'rejected',r.id).run();
     return J({ok:true,status:approve?'approved':'rejected'});}
   case 'admin_settings':{await need('admin');
     if(request.method==='POST'){csrf();
       if(inp.sms_token)await DB.prepare(`INSERT INTO settings(k,v) VALUES('sms_token',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(await sha(String(inp.sms_token))).run();
       for(const k of['house_edge','agent_commission'])if(inp[k]!==undefined)
         await DB.prepare(`INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(k,String(Math.max(0,Math.min(100,+inp[k])))).run();}
     return J({ok:true,settings:{house_edge:+await setting(DB,'house_edge','5'),agent_commission:+await setting(DB,'agent_commission','5'),sms_token_set:await setting(DB,'sms_token')!==''}});}
   case 'admin_block':{csrf();const ad=await need('admin');if(+inp.user_id===ad.id)return err('cannot_block_self');
     await DB.prepare(`UPDATE users SET is_blocked=? WHERE id=? AND role<>'admin'`).bind(inp.blocked?1:0,+inp.user_id).run();return J({ok:true,blocked:!!inp.blocked});}
   case 'admin_delete_user':{csrf();const ad=await need('admin');const uid=+inp.user_id;if(uid===ad.id)return err('cannot_delete_self');
     await DB.batch([DB.prepare(`DELETE FROM requests WHERE user_id=? OR agent_id=?`).bind(uid,uid),DB.prepare(`DELETE FROM ledger WHERE user_id=?`).bind(uid),
       DB.prepare(`UPDATE users SET parent_id=NULL WHERE parent_id=?`).bind(uid),DB.prepare(`DELETE FROM users WHERE id=? AND role<>'admin'`).bind(uid)]);
     return J({ok:true,deleted:true});}
   case 'admin_ledger':{await need('admin');const{results}=await DB.prepare(`SELECT l.*,u.username FROM ledger l JOIN users u ON u.id=l.user_id ORDER BY l.id DESC LIMIT 500`).all();return J({ok:true,ledger:results});}
   case 'admin_stats':{await need('admin');const q=async s=>(await DB.prepare(s).first()).v;
     return J({ok:true,stats:{agents:await q(`SELECT COUNT(*) v FROM users WHERE role='agent'`),users:await q(`SELECT COUNT(*) v FROM users WHERE role='user'`),
       user_balance:await q(`SELECT COALESCE(SUM(balance),0) v FROM users WHERE role='user'`),agent_balance:await q(`SELECT COALESCE(SUM(balance),0) v FROM users WHERE role='agent'`),
       pending_requests:await q(`SELECT COUNT(*) v FROM requests WHERE status='pending'`)}});}
   case 'sms_webhook':{const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'')||inp.token||'';
     const stored=await setting(DB,'sms_token');if(!stored||await sha(String(token))!==stored)return err('bad_token',401);
     const method=String(inp.method||'Bangla QR'),aAmt=Math.round(+inp.amount*100)/100,trxid=String(inp.trxid||'').trim().toUpperCase(),sender=String(inp.sender||'').trim()||null;
     if(!trxid||!(aAmt>0))return err('bad_payload');
     const eh=await sha(`${method}|${trxid}|${aAmt.toFixed(2)}|${sender||''}`);
     const prev=await DB.prepare(`SELECT * FROM sms_events WHERE event_hash=? OR trxid=? LIMIT 1`).bind(eh,trxid).first();
     if(prev)return J({ok:true,duplicate:true,result:prev.result,request_id:prev.request_id});
     const r=await DB.prepare(`SELECT * FROM requests WHERE trxid=? AND type='deposit' AND status='pending' AND amount=? LIMIT 1`).bind(trxid,aAmt).first();
     if(!r){await DB.prepare(`INSERT INTO sms_events(event_hash,trxid,method,amount,sender,result) VALUES(?,?,?,?,?,'unmatched')`).bind(eh,trxid,method,aAmt,sender).run();
       return J({ok:true,matched:false,result:'unmatched'});}
     let commission=0;
     if(r.agent_id){const ag=await DB.prepare(`SELECT balance FROM users WHERE id=?`).bind(r.agent_id).first();
       if(!ag||ag.balance<aAmt){await DB.prepare(`INSERT INTO sms_events(event_hash,trxid,method,amount,sender,request_id,result) VALUES(?,?,?,?,?,?,'agent_insufficient')`).bind(eh,trxid,method,aAmt,sender,r.id).run();
         return J({ok:true,matched:true,result:'agent_insufficient',request_id:r.id});}
       await adjust(DB,r.agent_id,-aAmt,'deposit_to_user','sms:req:'+r.id+':'+trxid);
       commission=Math.round(aAmt*+await setting(DB,'agent_commission','5'))/100;
       if(commission>0)await DB.prepare(`UPDATE users SET commission_balance=commission_balance+? WHERE id=?`).bind(commission,r.agent_id).run();}
     await adjust(DB,r.user_id,aAmt,'deposit','sms:req:'+r.id+':'+trxid);
     await DB.prepare(`UPDATE requests SET status='approved',decided_at=CURRENT_TIMESTAMP,sender=COALESCE(sender,?) WHERE id=?`).bind(sender,r.id).run();
     await DB.prepare(`INSERT INTO sms_events(event_hash,trxid,method,amount,sender,request_id,result) VALUES(?,?,?,?,?,?,'approved')`).bind(eh,trxid,method,aAmt,sender,r.id).run();
     return J({ok:true,matched:true,result:'approved',request_id:r.id,commission});}
   default:return err('unknown_action',404);
  }
 }catch(e){ if(Array.isArray(e))return err(e[0],e[1]); return err('server_error:'+e.message,500); }
}
