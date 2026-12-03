import {firebaseConfig,apiBaseUrl} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
const ready=!!(firebaseConfig.apiKey&&firebaseConfig.projectId);
const app=ready?initializeApp(firebaseConfig):null,auth=app?getAuth(app):null;
const loginForm=document.querySelector("#admin-login"),loginShell=document.querySelector(".admin-login-shell"),dashboard=document.querySelector("#dashboard"),msg=document.querySelector("#admin-message");
const t=k=>(window.svDictionaries?.[document.documentElement.lang==="en"?"en":"ar"]?.[k]||k);
let currentUser=null,lastDashboard=null;
function showMessage(s){if(msg)msg.textContent=s;}
async function api(path,options={}){
 if(!apiBaseUrl)throw new Error(t("securePending"));
 if(!currentUser)throw new Error("Authentication required");
 const token=await currentUser.getIdToken();
 const res=await fetch(apiBaseUrl+path,{...options,headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,...options.headers}});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.message||"Request failed ("+res.status+")");
 return data;
}
function setMetric(id,value){document.getElementById(id).textContent=value??"—";}
function renderDashboard(data){
 lastDashboard=data;
 const s=data.stats||{};
 setMetric("metric-responses",s.completedResponses);
 setMetric("metric-used",s.usedCodes);
 setMetric("metric-unused",s.unusedCodes);
 setMetric("metric-rate",s.completionRate==null?"—":s.completionRate+"%");
 const rows=document.querySelector("#response-rows");rows.replaceChildren();
 const list=Array.isArray(data.responses)?data.responses:[];
 if(!list.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=3;td.textContent=t("noResponses");tr.append(td);rows.append(tr);}
 else list.forEach(item=>{const tr=document.createElement("tr");[item.id||"—",item.submittedAt?new Date(item.submittedAt).toLocaleString():"—",item.surveyVersion||"—"].forEach(v=>{const td=document.createElement("td");td.textContent=String(v);tr.append(td);});rows.append(tr);});
 const chart=document.querySelector("#overview-chart");chart.replaceChildren();
 const summaries=Array.isArray(data.questionSummary)?data.questionSummary:[];
 if(!summaries.length){chart.className="empty-state";chart.textContent=t("noData");}
 else{chart.className="";summaries.forEach(q=>{const title=document.createElement("h3");title.textContent=q.question||("Q"+q.number);chart.append(title);(q.options||[]).forEach(o=>{const row=document.createElement("div");row.className="bar-row";const label=document.createElement("span");label.textContent=o.label;const track=document.createElement("div");track.className="bar-track";const fill=document.createElement("i");fill.style.width=Math.max(0,Math.min(100,Number(o.percentage)||0))+"%";track.append(fill);const count=document.createElement("b");count.textContent=String(o.count??0);row.append(label,track,count);chart.append(row);});});}
 document.querySelector(".notice").textContent=data.notice||t("securePending");
}
async function loadDashboard(){
 if(!currentUser)return;
 if(!apiBaseUrl){showMessage(t("securePending"));return;}
 showMessage(t("loading"));
 try{const data=await api("/admin/dashboard");if(data.ok===false)throw new Error(data.message||"Access denied");renderDashboard(data);showMessage("");}
 catch(e){showMessage(e.message);document.querySelector(".notice").textContent=e.message;}
}
if(!ready){showMessage(t("adminNotice"));}
else onAuthStateChanged(auth,async user=>{
 currentUser=user;
 loginShell.hidden=!!user;dashboard.hidden=!user;
 if(user)await loadDashboard();
});
loginForm.addEventListener("submit",async e=>{
 e.preventDefault();
 if(!auth){showMessage(t("adminNotice"));return;}
 showMessage(document.documentElement.lang==="en"?"Signing in…":"جارٍ تسجيل الدخول…");
 try{await signInWithEmailAndPassword(auth,document.querySelector("#email").value,document.querySelector("#password").value);}
 catch(_){showMessage(document.documentElement.lang==="en"?"Sign-in failed. Check your credentials and Firebase Authentication settings.":"تعذر تسجيل الدخول. راجع بيانات الحساب وإعدادات Firebase.");}
});
document.querySelector("#logout").addEventListener("click",()=>auth&&signOut(auth));
document.querySelector("#refresh-dashboard").addEventListener("click",loadDashboard);
document.querySelectorAll(".dash-tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".dash-tab").forEach(b=>b.classList.toggle("active",b===btn));
 document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==btn.dataset.tab);
}));
document.querySelector("#generate-codes").addEventListener("click",async()=>{
 const count=Math.max(1,Math.min(100,Number(document.querySelector("#code-count").value)||1)),out=document.querySelector("#codes-message");
 try{const data=await api("/admin/codes",{method:"POST",body:JSON.stringify({count})});const codes=Array.isArray(data.codes)?data.codes:[];if(!codes.length)throw new Error("No codes returned.");const csv="code\n"+codes.map(x=>'"'+String(x).replaceAll('"','""')+'"').join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="student-voice-access-codes.csv";a.click();URL.revokeObjectURL(a.href);out.textContent=document.documentElement.lang==="en"?"Codes created. Store the downloaded file securely.":"تم إنشاء الرموز. احتفظ بالملف الذي تم تنزيله في مكان آمن.";await loadDashboard();}
 catch(e){out.textContent=e.message;}
});
window.addEventListener("sv-language-change",()=>{if(lastDashboard)renderDashboard(lastDashboard);});
