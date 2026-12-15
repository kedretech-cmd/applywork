/* Applywork direct user-admin chat (Firestore) */
const AW_CHAT_CONFIG={apiKey:"AIzaSyD85S0lgVh7uqwXB1MB_aPEwc3OArIf3Js",authDomain:"applywork-chat.firebaseapp.com",projectId:"applywork-chat",storageBucket:"applywork-chat.firebasestorage.app",messagingSenderId:"285118820663",appId:"1:285118820663:web:7ca75cbd806ee239b8aab2"};
let awChat={db:null,chatId:null,unsub:null,admin:false};
function awChatId(){const s=session();if(s)return s.email.replace(/[^a-z0-9]/gi,"_");
 let id=localStorage.getItem("aw_chat_guest");if(!id){id="guest_"+Math.random().toString(36).slice(2,10);localStorage.setItem("aw_chat_guest",id)}return id}
async function awChatInit(){if(!AW_CHAT_CONFIG)return null;
 if(awChat.db)return awChat.db;
 const appMod=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
 const fsMod=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
 const app=appMod.initializeApp(AW_CHAT_CONFIG);
 awChat.db=fsMod.getFirestore(app);awChat.fs=fsMod;return awChat.db}
async function awOpenChat(admin=false){awChat.admin=admin;
 openModal(`<div class="modal-head"><h2>💬 ${admin?"Customer Chats":"Chat with Admin"}</h2><button class="modal-close" onclick="AW.closeModal()" aria-label="Close">✕</button></div>
 ${admin?'<div id="chatList" style="margin-bottom:12px">Loading chats…</div>':""}
 <div id="chatMsgs" style="height:320px;overflow:auto;border:1px solid var(--line);border-radius:14px;padding:14px;background:#f8fafc;display:flex;flex-direction:column;gap:8px"></div>
 <div style="display:flex;gap:8px;margin-top:12px">
  <input id="chatInput" placeholder="መልእክትዎን ይጻፉ… / Type a message…" style="flex:1" onkeydown="if(event.key==='Enter')AW.sendChat()">
  <button class="btn btn-primary" onclick="AW.sendChat()">Send</button></div>
 <p class="muted" style="margin-top:8px">Screenshot ከላኩ በኋላ transaction ID እዚህ ይጻፉ። Admin እዚህ ይመልሳል።</p>`,true);
 const db=await awChatInit();const box=document.querySelector("#chatMsgs");
 if(!db){box.innerHTML='<p class="muted">Chat is being set up — please use Telegram @kedres for now.</p>';return}
 const fs=awChat.fs;
 if(admin){const snap=await fs.getDocs(fs.collection(db,"chats"));
  const list=document.querySelector("#chatList");
  const docs=[...snap.docs].sort((a,b)=>(b.data().updated||0)-(a.data().updated||0));
  list.innerHTML=snap.empty?'<p class="muted">No customer chats yet.</p>':
   docs.map(d=>{const u=d.data();return `<button class="btn btn-ghost" style="display:flex;justify-content:space-between;width:100%;margin-bottom:8px;text-align:left" onclick="AW.openAdminChat('${d.id}')"><span><strong>${esc(u.name||"Guest")}</strong><br><small class="muted">${esc(u.email||d.id)}</small></span><span>Reply ›</span></button>`}).join("");
  if(docs.length)awListenChat(docs[0].id);
 }else awListenChat(awChatId())}
function awListenChat(chatId){awChat.chatId=chatId;const fs=awChat.fs,db=awChat.db;
 if(awChat.unsub)awChat.unsub();
 const q=fs.query(fs.collection(db,"chats",chatId,"messages"),fs.orderBy("when","asc"));
 awChat.unsub=fs.onSnapshot(q,snap=>{const box=document.querySelector("#chatMsgs");if(!box)return;
  box.innerHTML=snap.empty?`<p class="muted">ሰላም ${esc((session()&&session().name)||"")}! ምን ልርዳዎት? / Hello! How can we help?</p>`:
   snap.docs.map(d=>{const m=d.data();const mine=awChat.admin?m.from==="admin":m.from==="user";
    return `<div style="align-self:${mine?"flex-end":"flex-start"};background:${mine?"#2563EB":"#fff"};color:${mine?"#fff":"#142B4A"};border:1px solid var(--line);padding:9px 13px;border-radius:14px;max-width:82%">${esc(m.text)}</div>`}).join("");
  box.scrollTop=box.scrollHeight})}
async function awSendChat(){const input=document.querySelector("#chatInput");const text=(input.value||"").trim();
 if(!text||!awChat.db||!awChat.chatId)return;input.value="";
 const fs=awChat.fs,db=awChat.db,s=session();
 await fs.setDoc(fs.doc(db,"chats",awChat.chatId),{email:s?s.email:awChat.chatId,name:s?s.name:"Guest",updated:Date.now()},{merge:true});
 await fs.addDoc(fs.collection(db,"chats",awChat.chatId,"messages"),
  {text,from:awChat.admin?"admin":"user",when:Date.now()})}

async function awLoadTplSettings(){try{const db=await awChatInit();if(!db)return;
 const snap=await awChat.fs.getDoc(awChat.fs.doc(db,"chats","__settings__"));
 if(snap.exists()){const d=snap.data();
  if(d.tplPremium)localStorage.setItem("aw_tpl_premium",JSON.stringify(d.tplPremium));
  if(d.tplPrice)localStorage.setItem("aw_tpl_price",JSON.stringify(d.tplPrice));
  if(d.tplHidden)localStorage.setItem("aw_tpl_hidden",JSON.stringify(d.tplHidden));
  if(d.payDetails)localStorage.setItem("aw_paydetails",JSON.stringify(d.payDetails));
  if(d.announcement)localStorage.setItem("aw_announcement",JSON.stringify(d.announcement));
  if(typeof route==="function")route();
  if(typeof awShowAnnouncement==="function")awShowAnnouncement()}}catch(e){}}
async function awSaveTplSettings(map){try{const db=await awChatInit();if(!db)return;
 await awChat.fs.setDoc(awChat.fs.doc(db,"chats","__settings__"),{tplPremium:map,updated:Date.now()},{merge:true})}catch(e){}}
document.addEventListener("DOMContentLoaded",()=>setTimeout(awLoadTplSettings,800));

async function awSaveSettings(partial){try{const db=await awChatInit();if(!db)return;
 await awChat.fs.setDoc(awChat.fs.doc(db,"chats","__settings__"),{...partial,updated:Date.now()},{merge:true})}catch(e){}}
