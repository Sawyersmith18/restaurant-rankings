/* Firebase connector for the GitHub Pages copy of Restaurant Rankings.
   It gives the page the same claude.use('db' | 'user' | 'downloads') interface it has on claude.ai. */
(async()=>{
const V='10.14.1',B=`https://www.gstatic.com/firebasejs/${V}/`;
const load=src=>new Promise((r,j)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=j;document.head.appendChild(s)});
const done=f=>window.__fbResolve(f);
try{await load('firebase-config.js?v='+Date.now().toString(36).slice(0,5))}catch(e){}
const C=window.FB_CONFIG;
if(!C||!C.apiKey){done(()=>null);return}
try{await load(B+'firebase-app-compat.js');await Promise.all([load(B+'firebase-auth-compat.js'),load(B+'firebase-firestore-compat.js')])}catch(e){done(()=>null);return}
firebase.initializeApp(C);
const auth=firebase.auth(),fs=firebase.firestore();
try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}
// Firestore can't hold arrays directly inside arrays, so those are wrapped as {__a:[...]} on save and unwrapped on load.
const enc=(v,inArr)=>Array.isArray(v)?(inArr?{__a:v.map(x=>enc(x,true))}:v.map(x=>enc(x,true))):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,enc(x,false)])):v;
const dec=v=>Array.isArray(v)?v.map(dec):v&&typeof v==='object'?(Object.keys(v).length===1&&Array.isArray(v.__a)?v.__a.map(dec):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,dec(x)]))):v;
const prep=d=>enc(JSON.parse(JSON.stringify(d)),false);
const sd=d=>({id:d.id,exists:d.exists,data:()=>dec(d.data()),metadata:d.metadata});
const qs=sn=>({docs:sn.docs.map(sd),size:sn.size,empty:sn.empty,metadata:sn.metadata,docChanges:()=>sn.docChanges().map(c=>({type:c.type,doc:sd(c.doc),oldIndex:c.oldIndex,newIndex:c.newIndex}))});
const wq=q=>({orderBy:(...a)=>wq(q.orderBy(...a)),limit:n=>wq(q.limit(n)),where:(...a)=>wq(q.where(...a)),get:async()=>qs(await q.get()),onSnapshot:(cb,err)=>q.onSnapshot({includeMetadataChanges:true},sn=>cb(qs(sn)),err)});
const db={collection:c=>wq(fs.collection(c)),doc:p=>{const r=fs.doc(p);return{id:r.id,path:p,set:d=>r.set(prep(d)),update:d=>r.update(prep(d)),delete:()=>r.delete(),get:async()=>sd(await r.get())}}};
const authReady=new Promise(r=>{try{auth.getRedirectResult().catch(()=>{})}catch(e){}const u=auth.onAuthStateChanged(x=>{u();r(x)})});
const owner=()=>{const u=auth.currentUser;return!!(u&&u.email&&(window.FB_OWNERS||[]).some(e=>e.toLowerCase()===u.email.toLowerCase()))};
const user={isOwner:async()=>{await authReady;return owner()},canEdit:async()=>{await authReady;return owner()},
  who:()=>auth.currentUser&&auth.currentUser.email,
  signIn:async()=>{const pr=new firebase.auth.GoogleAuthProvider();try{await auth.signInWithPopup(pr);location.reload()}catch(e){const c=(e&&e.code)||'';if(/popup-blocked|operation-not-supported|web-storage/.test(c))return auth.signInWithRedirect(pr);if(!/popup-closed|cancelled-popup/.test(c))throw e}},
  signOut:async()=>{await auth.signOut();try{localStorage.removeItem('rr-role');localStorage.removeItem('rr-cache-v1')}catch(e){}location.reload()}};
const downloads={save:async({filename,data})=>{const t=/\.json$/.test(filename)?'application/json':/\.csv$/.test(filename)?'text/csv':'text/plain';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:t}));a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}};
await authReady;
done(n=>n==='db'?db:n==='user'?user:n==='downloads'?downloads:null);
})();
