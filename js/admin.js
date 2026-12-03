import {firebaseConfig} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {getAuth,signInWithEmailAndPassword,signOut,setPersistence,browserSessionPersistence} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {getDatabase,ref,get,set,onValue} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const ADMIN_UID="iX8hMcDO48f17w2etuHU15Ckt6t1";
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const $=s=>document.querySelector(s);
const gateShell=$("#admin-gate-shell"),gateForm=$("#admin-gate-form"),gateMsg=$("#admin-gate-message");
const loginForm=$("#admin-login"),loginShell=$("#admin-login-shell"),dashboard=$("#dashboard"),msg=$("#admin-message");
const gateKey="sv_admin_gate_passed",alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const t=k=>(window.svDictionaries?.[document.documentElement.lang==="en"?"en":"ar"]?.[k]||k);
let currentUser=null,lastData=null,allCodes={},allResponses=[],stopResponses=null,stopCodes=null;
const gatePassed=()=>sessionStorage.getItem(gateKey)==="yes";
function showGate(){gateShell.hidden=false;loginShell.hidden=true;dashboard.hidden=true;}
function showLogin(){gateShell.hidden=true;loginShell.hidden=false;dashboard.hidden=true;}
function showDashboard(){gateShell.hidden=true;loginShell.hidden=true;dashboard.hidden=false;}
function showMessage(s){if(msg)msg.textContent=s;}
function metric(id,v){const el=document.getElementById(id);if(el)el.textContent=v??"—";}
function stopLive(){if(stopResponses)stopResponses();if(stopCodes)stopCodes();stopResponses=stopCodes=null;}
function downloadCsv(filename,lines){const blob=new Blob(["\uFEFF"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function render(data){
 lastData=data;allCodes=data.codes||{};allResponses=data.responses||[];
 const used=new Set(allResponses.map(x=>x.code||x.id));
 const totalCodes=Object.keys(allCodes).length,usedCount=used.size,unused=Object.keys(allCodes).filter(c=>allCodes[c]===true&&!used.has(c)).length;
 metric("metric-responses",allResponses.length);metric("metric-used",usedCount);metric("metric-unused",unused);
 metric("metric-rate",totalCodes?Math.round(usedCount/totalCodes*100)+"%":"0%");
 const rows=$("#response-rows");rows.replaceChildren();
 if(!allResponses.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=3;td.textContent=t("noResponses");tr.append(td);rows.append(tr);}
 allResponses.forEach(x=>{
  const tr=document.createElement("tr");
  [x.code||x.id,x.submittedAt?new Date(x.submittedAt).toLocaleString():"—",x.surveyVersion||"—"].forEach(v=>{const td=document.createElement("td");td.textContent=String(v);tr.append(td);});
  rows.append(tr);
  const detail=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=3;
  const details=document.createElement("details"),summary=document.createElement("summary");summary.textContent="عرض إجابات رقم "+(x.code||x.id);details.append(summary);
  for(let i=1;i<=20;i++){const p=document.createElement("p");p.textContent="س"+i+": "+(x.answers?.["q"+i]||"—");details.append(p);}
  cell.append(details);detail.append(cell);rows.append(detail);
 });
 const chart=$("#overview-chart");chart.replaceChildren();
 if(!allResponses.length){chart.textContent="لم تصل أي مشاركة حتى الآن. ستظهر النتائج هنا تلقائيًا عند إرسال أول استبيان.";}
 else for(let i=1;i<=20;i++){
  const counts={};allResponses.forEach(x=>{const v=x.answers?.["q"+i];if(v)counts[v]=(counts[v]||0)+1;});
  const h=document.createElement("h3");h.textContent="السؤال "+i;chart.append(h);
  Object.entries(counts).sort((a,b)=>b[1]-a[1]).forEach(([label,count])=>{const p=document.createElement("p");p.textContent=label+" — "+count+" ("+Math.round(count/Math.max(1,allResponses.length)*100)+"%)";chart.append(p);});
 }
 const available=Object.keys(allCodes).filter(c=>allCodes[c]===true&&!used.has(c));
 const codeList=$("#codes-list");codeList.textContent=available.map(c=>c+" — متاح").join("\n")||"لا توجد أرقام دخول متاحة حاليًا.";codeList.style.whiteSpace="pre-wrap";
 const expired=$("#expired-codes-list");if(expired){expired.textContent=[...used].map(c=>c+" — مستخدم وغير صالح مرة أخرى").join("\n")||"لا توجد كوبونات منتهية حتى الآن.";expired.style.whiteSpace="pre-wrap";}
 const report=$("#report-summary");if(report)report.textContent="إجمالي المشاركات: "+allResponses.length+"\nالرموز المستخدمة: "+usedCount+"\nالرموز المتاحة: "+unused+"\nمعدل استخدام الرموز: "+(totalCodes?Math.round(usedCount/totalCodes*100):0)+"%";
 const notice=$(".notice");if(notice)notice.textContent="متصل بقاعدة البيانات — يتم تحديث المشاركات والرموز تلقائيًا.";
}
function startLive(){
 stopLive();
 showMessage("تم تسجيل الدخول. جارٍ تحميل البيانات المباشرة…");
 stopResponses=onValue(ref(db,"responses"),snap=>{
  const raw=snap.val()||{};
  const responses=Object.entries(raw).map(([code,v])=>({code,submittedAt:v.submittedAt,surveyVersion:v.surveyVersion,answers:v.answers||{}}));
  render({responses,codes:allCodes});showMessage("");
 },err=>{console.error("Responses listener:",err);showMessage("تعذر قراءة المشاركات. راجع صلاحيات Firebase المنشورة.");});
 stopCodes=onValue(ref(db,"accessCodes"),snap=>{
  allCodes=snap.val()||{};render({responses:allResponses,codes:allCodes});
 },err=>{console.error("Codes listener:",err);showMessage("تعذر قراءة رموز الدخول. راجع صلاحيات Firebase المنشورة.");});
 const gen=$("#generate-codes"),dl=$("#download-codes");if(gen)gen.disabled=false;if(dl)dl.disabled=false;
}
gateForm.addEventListener("submit",e=>{
 e.preventDefault();
 if($("#admin-gate-code").value.trim()!=="777"){gateMsg.textContent="رمز الإدارة غير صحيح.";return;}
 sessionStorage.setItem(gateKey,"yes");gateMsg.textContent="";
 showLogin();
});
loginForm.addEventListener("submit",async e=>{
 e.preventDefault();const btn=loginForm.querySelector('button[type="submit"]');if(btn)btn.disabled=true;
 showMessage("جارٍ التحقق من البريد وكلمة المرور…");
 try{
  await setPersistence(auth,browserSessionPersistence);
  const credential=await signInWithEmailAndPassword(auth,$("#email").value.trim(),$("#password").value);
  if(credential.user.uid!==ADMIN_UID){await signOut(auth);throw new Error("NOT_AUTHORIZED");}
  currentUser=credential.user;showDashboard();startLive();
 }catch(error){
  console.error("Admin login failed:",error);
  showLogin();
  showMessage(error.message==="NOT_AUTHORIZED"?"هذا الحساب غير مصرح له بلوحة الإدارة.":"فشل تسجيل الدخول. تأكد من البريد وكلمة المرور، وأن حساب الإدارة هو الحساب المعتمد في Firebase.");
 }finally{if(btn)btn.disabled=false;}
});
$("#logout").addEventListener("click",async()=>{
 stopLive();sessionStorage.removeItem(gateKey);currentUser=null;await signOut(auth);showGate();showMessage("");
});
$("#refresh-dashboard").addEventListener("click",async()=>{
 if(!currentUser||currentUser.uid!==ADMIN_UID)return;
 showMessage("جارٍ تحديث البيانات…");
 try{const [r,c]=await Promise.all([get(ref(db,"responses")),get(ref(db,"accessCodes"))]);const raw=r.val()||{};const responses=Object.entries(raw).map(([code,v])=>({code,submittedAt:v.submittedAt,surveyVersion:v.surveyVersion,answers:v.answers||{}}));render({responses,codes:c.val()||{}});showMessage("تم تحديث البيانات.");}
 catch(e){console.error(e);showMessage("تعذر تحديث البيانات. تحقق من اتصال Firebase وصلاحيات الإدارة.");}
});
document.querySelectorAll(".dash-tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".dash-tab").forEach(b=>b.classList.toggle("active",b===btn));
 document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==btn.dataset.tab);
}));
function makeCode(){const bytes=new Uint8Array(20);crypto.getRandomValues(bytes);return Array.from(bytes,b=>alphabet[b&31]).join("");}
$("#generate-codes").addEventListener("click",async()=>{
 if(!currentUser||currentUser.uid!==ADMIN_UID)return;
 const btn=$("#generate-codes"),count=Math.min(500,Math.max(1,Number($("#code-count").value)||1));
 btn.disabled=true;$("#codes-message").textContent="جارٍ إنشاء الأرقام…";
 try{
  const fresh=[];while(fresh.length<count){const c=makeCode();if(!allCodes[c]&&!fresh.includes(c))fresh.push(c);}
  await Promise.all(fresh.map(c=>set(ref(db,"accessCodes/"+c),true)));
  $("#codes-message").textContent="تم إنشاء "+fresh.length+" رقم دخول وحفظها. نزّل القائمة ووزّع كل رقم على طالب واحد.";
 }catch(e){console.error(e);$("#codes-message").textContent="فشل إنشاء الأرقام. تحقق من صلاحيات Firebase."; }
 finally{btn.disabled=false;}
});
$("#download-codes").addEventListener("click",()=>{
 if(!currentUser||currentUser.uid!==ADMIN_UID)return;
 const used=new Set(allResponses.map(x=>x.code||x.id));
 downloadCsv("student-voice-access-codes.csv",["رقم الدخول,الحالة",...Object.keys(allCodes).map(c=>c+","+(used.has(c)?"مستخدم":"متاح"))]);
});
const reportButton=$("#download-report");if(reportButton)reportButton.addEventListener("click",()=>{
 if(!currentUser||currentUser.uid!==ADMIN_UID)return;
 const header=["رقم المشاركة","تاريخ الإرسال","نسخة الاستبيان",...Array.from({length:20},(_,i)=>"س"+(i+1))];
 const lines=[header.join(",") ,...allResponses.map(x=>[x.code||x.id,x.submittedAt?new Date(x.submittedAt).toISOString():"",x.surveyVersion||"",...Array.from({length:20},(_,i)=>x.answers?.["q"+(i+1)]||"")].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(","))];
 downloadCsv("student-voice-responses-report.csv",lines);
});
window.addEventListener("sv-language-change",()=>{if(lastData)render(lastData);});
(async()=>{try{await signOut(auth);}catch(e){console.warn("Initial sign out:",e);}showGate();})();
