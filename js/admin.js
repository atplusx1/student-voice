import {firebaseConfig} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {getDatabase,ref,get} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";
const ADMIN_UID="iX8hMcDO48f17w2etuHU15Ckt6t1";
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const loginForm=document.querySelector("#admin-login"),loginShell=document.querySelector(".admin-login-shell"),dashboard=document.querySelector("#dashboard"),msg=document.querySelector("#admin-message");
const t=k=>(window.svDictionaries?.[document.documentElement.lang==="en"?"en":"ar"]?.[k]||k);
let currentUser=null,lastData=null;
function showMessage(s){if(msg)msg.textContent=s;}
function metric(id,v){document.getElementById(id).textContent=v??"—";}
function render(data){
 lastData=data;const list=data.responses||[];
 metric("metric-responses",list.length);metric("metric-used",list.length);metric("metric-unused","—");metric("metric-rate",list.length?"100%":"0%");
 const rows=document.querySelector("#response-rows");rows.replaceChildren();
 if(!list.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=3;td.textContent=t("noResponses");tr.append(td);rows.append(tr);}
 list.forEach(x=>{const tr=document.createElement("tr");[x.id,new Date(x.submittedAt||Date.now()).toLocaleString(),x.surveyVersion||"—"].forEach(v=>{const td=document.createElement("td");td.textContent=String(v);tr.append(td);});rows.append(tr);});
 const chart=document.querySelector("#overview-chart");chart.replaceChildren();
 for(let i=1;i<=20;i++){
  const counts={};list.forEach(x=>{const v=x.answers?.["q"+i];if(v)counts[v]=(counts[v]||0)+1;});
  const h=document.createElement("h3");h.textContent="السؤال "+i;chart.append(h);
  Object.entries(counts).forEach(([label,count])=>{const p=document.createElement("p");p.textContent=label+" — "+count+" ("+Math.round(count/Math.max(1,list.length)*100)+"%)";chart.append(p);});
 }
 document.querySelector(".notice").textContent="البيانات مباشرة من Firebase Realtime Database.";
}
async function loadDashboard(){
 if(!currentUser||currentUser.uid!==ADMIN_UID)return;
 showMessage("جارٍ تحميل النتائج…");
 try{
  const snap=await get(ref(db,"responses")),raw=snap.val()||{};
  const responses=Object.entries(raw).map(([id,v])=>({id,submittedAt:v.submittedAt,surveyVersion:v.surveyVersion,answers:v.answers||{}}));
  render({responses});showMessage("");
 }catch(e){showMessage("تعذر تحميل النتائج. تأكد من تطبيق قواعد Firebase وتسجيل الدخول بحساب الإدارة.");}
}
onAuthStateChanged(auth,async user=>{
 currentUser=user;
 if(user&&user.uid!==ADMIN_UID){await signOut(auth);showMessage("هذا الحساب غير مصرح له بالإدارة.");return;}
 loginShell.hidden=!!user;dashboard.hidden=!user;
 if(user)await loadDashboard();
});
loginForm.addEventListener("submit",async e=>{
 e.preventDefault();showMessage("جارٍ تسجيل الدخول…");
 try{await signInWithEmailAndPassword(auth,document.querySelector("#email").value,document.querySelector("#password").value);}
 catch(e){showMessage("تعذر تسجيل الدخول. راجع البريد وكلمة المرور.");}
});
document.querySelector("#logout").addEventListener("click",()=>signOut(auth));
document.querySelector("#refresh-dashboard").addEventListener("click",loadDashboard);
document.querySelectorAll(".dash-tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".dash-tab").forEach(b=>b.classList.toggle("active",b===btn));
 document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==btn.dataset.tab);
}));
document.querySelector("#generate-codes").addEventListener("click",()=>{document.querySelector("#codes-message").textContent="يتم إنشاء حسابات الطلاب من أداة التشغيل المحلية، وليس من المتصفح.";});
window.addEventListener("sv-language-change",()=>{if(lastData)render(lastData);});
