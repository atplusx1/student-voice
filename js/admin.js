import {firebaseConfig} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {getDatabase,ref,get,set} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const ADMIN_UID="iX8hMcDO48f17w2etuHU15Ckt6t1";
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const gateShell=document.querySelector("#admin-gate-shell"),gateForm=document.querySelector("#admin-gate-form"),gateMsg=document.querySelector("#admin-gate-message");
const loginForm=document.querySelector("#admin-login"),loginShell=document.querySelector("#admin-login-shell"),dashboard=document.querySelector("#dashboard"),msg=document.querySelector("#admin-message");
const gateKey="sv_admin_gate_passed";
const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const t=k=>(window.svDictionaries?.[document.documentElement.lang==="en"?"en":"ar"]?.[k]||k);
let currentUser=null,lastData=null,allCodes={},allResponses=[];
const gatePassed=()=>sessionStorage.getItem(gateKey)==="yes";
function showGate(){gateShell.hidden=false;loginShell.hidden=true;dashboard.hidden=true;}
function showLogin(){gateShell.hidden=true;loginShell.hidden=false;dashboard.hidden=true;}
function showDashboard(){gateShell.hidden=true;loginShell.hidden=true;dashboard.hidden=false;}
function showMessage(s){if(msg)msg.textContent=s;}
function metric(id,v){document.getElementById(id).textContent=v??"—";}
function render(data){
 lastData=data;allCodes=data.codes||{};allResponses=data.responses||[];
 const used=new Set(allResponses.map(x=>x.code||x.id));
 metric("metric-responses",allResponses.length);metric("metric-used",used.size);
 metric("metric-unused",Object.keys(allCodes).filter(c=>allCodes[c]===true&&!used.has(c)).length);
 metric("metric-rate",Object.keys(allCodes).length?Math.round(used.size/Object.keys(allCodes).length*100)+"%":"0%");
 const rows=document.querySelector("#response-rows");rows.replaceChildren();
 if(!allResponses.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=3;td.textContent=t("noResponses");tr.append(td);rows.append(tr);}
 allResponses.forEach(x=>{
  const tr=document.createElement("tr");
  [x.code||x.id,new Date(x.submittedAt||Date.now()).toLocaleString(),x.surveyVersion||"—"].forEach(v=>{const td=document.createElement("td");td.textContent=String(v);tr.append(td);});
  rows.append(tr);
  const detail=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=3;
  const details=document.createElement("details"),summary=document.createElement("summary");summary.textContent="عرض إجابات رقم "+(x.code||x.id);details.append(summary);
  for(let i=1;i<=20;i++){const p=document.createElement("p");p.textContent="س"+i+": "+(x.answers?.["q"+i]||"—");details.append(p);}
  cell.append(details);detail.append(cell);rows.append(detail);
 });
 const chart=document.querySelector("#overview-chart");chart.replaceChildren();
 for(let i=1;i<=20;i++){
  const counts={};allResponses.forEach(x=>{const v=x.answers?.["q"+i];if(v)counts[v]=(counts[v]||0)+1;});
  const h=document.createElement("h3");h.textContent="السؤال "+i;chart.append(h);
  Object.entries(counts).forEach(([label,count])=>{const p=document.createElement("p");p.textContent=label+" — "+count+" ("+Math.round(count/Math.max(1,allResponses.length)*100)+"%)";chart.append(p);});
 }
 const usedCodes=new Set(allResponses.map(x=>x.code||x.id));
 const codeList=document.querySelector("#codes-list");
 const availableCodes=Object.keys(allCodes).filter(code=>allCodes[code]===true&&!usedCodes.has(code));
 codeList.textContent=availableCodes.map(code=>code+" — متاح").join("\n")||"لا توجد أرقام دخول متاحة حاليًا.";
 codeList.style.whiteSpace="pre-wrap";
 const expiredList=document.querySelector("#expired-codes-list");
 if(expiredList){
  const expired=[...usedCodes];
  expiredList.textContent=expired.map(code=>code+" — غير صالح (تم استخدامه بالفعل)").join("\n")||"لا توجد كوبونات منتهية حتى الآن.";
  expiredList.style.whiteSpace="pre-wrap";
 }
 document.querySelector(".notice").textContent="البيانات مباشرة من Firebase Realtime Database.";
}
async function loadDashboard(){
 if(!currentUser||currentUser.uid!==ADMIN_UID||!gatePassed())return;
 showMessage("جارٍ تحميل النتائج…");
 try{
  const [rSnap,cSnap]=await Promise.all([get(ref(db,"responses")),get(ref(db,"accessCodes"))]);
  const raw=rSnap.val()||{},codes=cSnap.val()||{};
  const responses=Object.entries(raw).map(([code,v])=>({code,submittedAt:v.submittedAt,surveyVersion:v.surveyVersion,answers:v.answers||{}}));
  render({responses,codes});showMessage("");
 }catch(e){showMessage("تعذر تحميل النتائج. تأكد من نشر قواعد Firebase الصحيحة.");}
}
gateForm.addEventListener("submit",e=>{
 e.preventDefault();
 if(document.querySelector("#admin-gate-code").value.trim()!=="777"){gateMsg.textContent="رمز الإدارة غير صحيح.";return;}
 sessionStorage.setItem(gateKey,"yes");
 gateMsg.textContent="";
 if(currentUser?.uid===ADMIN_UID){showDashboard();loadDashboard();}
 else showLogin();
});
await signOut(auth); // Require fresh email/password authentication on every dashboard visit.
onAuthStateChanged(auth,async user=>{
 currentUser=user;
 if(!gatePassed()){showGate();return;}
 if(user&&user.uid!==ADMIN_UID){
  await signOut(auth);
  showLogin();
  showMessage("هذا الحساب غير مصرح له بالإدارة.");
  return;
 }
 if(user){
  showDashboard();
  const generateButton=document.querySelector("#generate-codes");if(generateButton)generateButton.disabled=false;
  const downloadButton=document.querySelector("#download-codes");if(downloadButton)downloadButton.disabled=false;
  await loadDashboard();
 }else showLogin();
});
loginForm.addEventListener("submit",async e=>{
 e.preventDefault();showMessage("جارٍ التحقق من البريد وكلمة المرور…");
 try{await signInWithEmailAndPassword(auth,document.querySelector("#email").value.trim(),document.querySelector("#password").value);}
 catch(e){showMessage("تعذر تسجيل الدخول. راجع البريد وكلمة المرور.");}
});
document.querySelector("#logout").addEventListener("click",async()=>{
 sessionStorage.removeItem(gateKey);
 await signOut(auth);
 showGate();
});
document.querySelector("#refresh-dashboard").addEventListener("click",loadDashboard);
document.querySelectorAll(".dash-tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".dash-tab").forEach(b=>b.classList.toggle("active",b===btn));
 document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==btn.dataset.tab);
}));
function makeCode(){const bytes=new Uint8Array(20);crypto.getRandomValues(bytes);return Array.from(bytes,b=>alphabet[b&31]).join("");}
document.querySelector("#generate-codes").addEventListener("click",async()=>{
 if(!currentUser||currentUser.uid!==ADMIN_UID||!gatePassed())return;
 const btn=document.querySelector("#generate-codes"),count=Math.min(500,Math.max(1,Number(document.querySelector("#code-count").value)||1));
 btn.disabled=true;document.querySelector("#codes-message").textContent="جارٍ إنشاء الأرقام…";
 try{
  const fresh=[];while(fresh.length<count){const c=makeCode();if(!allCodes[c]&&!fresh.includes(c))fresh.push(c);}
  await Promise.all(fresh.map(c=>set(ref(db,"accessCodes/"+c),true)));
  document.querySelector("#codes-message").textContent="تم إنشاء "+fresh.length+" رقم دخول وحفظها في Firebase. نزّل القائمة ووزّع كل رقم على طالب واحد.";
  await loadDashboard();
 }catch(e){document.querySelector("#codes-message").textContent="فشل إنشاء الأرقام. تأكد من نشر قواعد Firebase الصحيحة.";}
 if(btn)btn.disabled=false;
});
document.querySelector("#download-codes").addEventListener("click",()=>{
 if(!currentUser||currentUser.uid!==ADMIN_UID||!gatePassed())return;
 const used=new Set(allResponses.map(x=>x.code||x.id));
 const lines=["رقم الدخول,الحالة",...Object.keys(allCodes).map(c=>c+","+(used.has(c)?"مستخدم":"متاح"))];
 const blob=new Blob(["\uFEFF"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="student-voice-access-codes.csv";a.click();URL.revokeObjectURL(url);
});
window.addEventListener("sv-language-change",()=>{if(lastData)render(lastData);});
