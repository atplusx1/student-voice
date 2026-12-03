import {firebaseConfig} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {getAuth,signInAnonymously,signOut} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {getDatabase,ref,set,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
let signedUser=null;
const studentCode=sessionStorage.getItem("sv_access_code")||"";
const submitButton=document.querySelector('#survey-form button[type="submit"]');
const sessionReady=(async()=>{
 try{
  if(auth.currentUser&&!auth.currentUser.isAnonymous)await signOut(auth);
  if(!auth.currentUser)await signInAnonymously(auth);
  signedUser=auth.currentUser;
  if(!signedUser?.isAnonymous)throw new Error("Anonymous session unavailable");
 }catch(error){
  console.error("Student anonymous session error:",error);
  document.querySelector("#survey-message").textContent="تعذر تجهيز جلسة المشاركة. حدّث الصفحة وحاول مرة أخرى.";
  throw error;
 }
})();
if(!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{20}$/.test(studentCode))location.replace("student.html");
const qs=[
["هل تعرف الدور الأساسي للاتحادات الطلابية داخل المدرسة؟","Do you understand the main role of student unions at school?",["أعرفه جيدًا","لدي معرفة متوسطة","سمعت عنها فقط","لا أعرف"],["Very well","To some extent","I have only heard of them","Not at all"]],
["هل سبق لك المشاركة في نشاط نظمه اتحاد الطلاب؟","Have you ever participated in an activity organized by the student union?",["نعم، أكثر من مرة","نعم، مرة واحدة","لا، لكن أرغب","لا"],["Yes, more than once","Yes, once","No, but I would like to","No"]],
["إلى أي مدى تشعر أن رأي الطلاب مسموع في المدرسة؟","To what extent do you feel students' opinions are heard at school?",["بدرجة كبيرة","بدرجة متوسطة","بدرجة قليلة","غير مسموع"],["To a great extent","To a moderate extent","To a small extent","Not heard"]],
["ما أهم دور ينبغي أن يقوم به اتحاد الطلاب؟","What is the most important role of a student union?",["تمثيل آراء الطلاب","تنظيم الأنشطة","حل المشكلات","تنمية القيادة"],["Representing students' views","Organizing activities","Solving problems","Developing leadership"]],
["هل تتيح الأنشطة المدرسية فرصًا متكافئة للطلاب؟","Do school activities provide equal opportunities for students?",["دائمًا","غالبًا","أحيانًا","نادرًا"],["Always","Often","Sometimes","Rarely"]],
["ما المهارة الأهم التي ينبغي أن يكتسبها عضو الاتحاد؟","What is the most important skill a student union member should develop?",["القيادة","الحوار والإقناع","العمل الجماعي","حل المشكلات"],["Leadership","Dialogue and persuasion","Teamwork","Problem-solving"]],
["هل ترى أن الحوار واحترام الاختلاف من أساسيات المواطنة؟","Do you consider dialogue and respect for differences essential to citizenship?",["بشدة","إلى حد ما","قليلًا","لا أرى ذلك"],["Absolutely","To some extent","A little","No"]],
["ما مدى اعتزازك بالهوية والثقافة المصرية؟","How proud are you of Egyptian identity and culture?",["كبير جدًا","كبير","متوسط","أحتاج معرفة أكبر"],["Very proud","Proud","Moderately proud","I would like to learn more"]],
["هل يمكن الانفتاح على ثقافات العالم مع الحفاظ على الهوية؟","Can we engage with world cultures while preserving our identity?",["نعم بالتأكيد","نعم مع الوعي والانتقاء","لست متأكدًا","لا"],["Definitely","Yes, thoughtfully and selectively","Not sure","No"]],
["ما المجال العالمي الذي تود التعرف إليه أكثر؟","Which global topic would you most like to explore?",["التكنولوجيا والابتكار","الثقافات واللغات","العلوم والبيئة","المواطنة وحقوق الإنسان"],["Technology and innovation","Cultures and languages","Science and the environment","Citizenship and human rights"]],
["هل تتحقق من صحة المعلومات قبل نشرها على الإنترنت؟","Do you verify information before sharing it online?",["دائمًا","غالبًا","أحيانًا","نادرًا"],["Always","Often","Sometimes","Rarely"]],
["ما مدى أهمية الأمان والخصوصية الرقمية للطلاب؟","How important are digital safety and privacy for students?",["ضرورية جدًا","مهمة","مهمة إلى حد ما","لا أعرف"],["Essential","Important","Somewhat important","Not sure"]],
["هل ترغب في المشاركة في مبادرات تطوعية لخدمة المجتمع؟","Would you like to take part in community volunteer initiatives?",["نعم جدًا","نعم","ربما","لا حاليًا"],["Very much","Yes","Maybe","Not at the moment"]],
["ما القضية المجتمعية الأقرب لاهتمامك؟","Which community issue interests you most?",["البيئة والنظافة","التعليم","الصحة والوعي","التكافل الاجتماعي"],["Environment and cleanliness","Education","Health and awareness","Social solidarity"]],
["هل تشجع المدرسة الطلاب على اقتراح مبادرات جديدة؟","Does the school encourage students to propose new initiatives?",["بشكل واضح","أحيانًا","بشكل محدود","لا أعرف"],["Clearly","Sometimes","To a limited extent","Not sure"]],
["ما الطريقة الأفضل لعرض مقترحات الطلاب؟","What is the best way to present students' proposals?",["منصة إلكترونية","لقاءات مباشرة","صندوق مقترحات","ممثلون عن الفصول"],["An online platform","In-person meetings","A suggestion box","Class representatives"]],
["هل تفضل العمل ضمن فريق لتنفيذ فكرة طلابية؟","Would you prefer working in a team to implement a student idea?",["نعم جدًا","نعم","أفضل العمل الفردي","حسب طبيعة الفكرة"],["Definitely","Yes","I prefer working individually","It depends on the idea"]],
["ما الذي قد يمنعك من المشاركة في أنشطة الاتحاد؟","What might prevent you from joining student union activities?",["ضيق الوقت","عدم معرفة الفرص","الخجل أو ضعف الثقة","لا توجد عوائق"],["Limited time","Not knowing about opportunities","Shyness or low confidence","No barriers"]],
["كيف يمكن قياس نجاح مبادرة طلابية؟","How can the success of a student initiative be measured?",["عدد المشاركين","تحسن المشكلة","استمرار المبادرة","آراء المستفيدين"],["Number of participants","Improvement in the issue","Sustainability of the initiative","Beneficiaries' feedback"]],
["ما اقتراحك لتطوير دور الاتحادات الطلابية في إعداد طالب عالمي متجذر؟","What is your suggestion for developing student unions to prepare globally minded students rooted in their identity?",null,null]
];
const host=document.querySelector("#questions");
function render(preserve=true){
 const en=document.documentElement.lang==="en",saved={};
 if(preserve)qs.forEach((q,i)=>{saved[i]=document.querySelector('input[name="q'+(i+1)+'"]:checked')?.value||document.querySelector('[name="q'+(i+1)+'"]')?.value||"";});
 host.innerHTML="";
 qs.forEach((q,i)=>{const box=document.createElement("section");box.className="question";const title=document.createElement("div");title.className="qtitle";title.textContent=(i+1)+". "+(en?q[1]:q[0]);box.append(title);if(q[2]){const opts=document.createElement("div");opts.className="options";(en?q[3]:q[2]).forEach((v,j)=>{const l=document.createElement("label");l.className="option";const inp=document.createElement("input");inp.type="radio";inp.name="q"+(i+1);inp.value=v;inp.required=true;inp.checked=preserve&&(saved[i]===v||(en&&saved[i]===q[2][j])||(!en&&saved[i]===q[3][j]));inp.addEventListener("change",progress);l.append(inp,document.createTextNode(v));opts.append(l);});box.append(opts);}else{const t=document.createElement("textarea");t.className="answer-textarea";t.name="q20";t.rows=4;t.maxLength=700;t.placeholder=en?"Write your suggestion (optional)…":"اكتب اقتراحك (اختياري)…";t.value=saved[i];t.addEventListener("input",progress);box.append(t);}host.append(box);});
 progress();
}
function progress(){let n=0;qs.forEach((q,i)=>{const name="q"+(i+1);if(document.querySelector('input[name="'+name+'"]:checked')||(document.querySelector('[name="'+name+'"]')?.value||"").trim())n++;});const en=document.documentElement.lang==="en";document.querySelector("#progress-count").textContent=en?n+" of 20 questions":n+" من 20 سؤالًا";document.querySelector("#progress-bar").style.width=(n/20*100)+"%";}
window.addEventListener("sv-language-change",()=>render(true));render(false);
document.querySelector("#clear-answers").addEventListener("click",()=>{document.querySelector("#survey-form").reset();progress();document.querySelector("#survey-message").textContent=document.documentElement.lang==="en"?"Answers cleared from this page.":"تم مسح الإجابات من هذه الصفحة."});
document.querySelector("#survey-form").addEventListener("submit",async e=>{
 e.preventDefault();
 const msg=document.querySelector("#survey-message"),en=document.documentElement.lang==="en";
 try{await sessionReady;}catch(error){msg.textContent="تعذر الاتصال الآمن. أعد تحميل الصفحة وحاول مرة أخرى.";return;}
 if(!signedUser){msg.textContent=en?"Secure session is not ready.":"لم تجهز جلسة المشاركة بعد. أعد المحاولة.";return;}
 const answers={};
 for(let i=0;i<20;i++){
  const name="q"+(i+1),picked=document.querySelector('input[name="'+name+'"]:checked')?.value;
  let value=picked||document.querySelector('[name="'+name+'"]')?.value||"";
  if(i<19&&!value){msg.textContent=en?"Please answer questions 1–19.":"يرجى الإجابة عن الأسئلة من 1 إلى 19.";return;}
  if(en&&picked){const j=qs[i][3].indexOf(picked);if(j>=0)value=qs[i][2][j];}
  answers[name]=value;
 }
 const btn=document.querySelector("#survey-form button[type=\"submit\"], #survey-form button");if(btn)btn.disabled=true;
 msg.textContent=en?"Submitting…":"جارٍ الإرسال…";
 try{
  await set(ref(db,"responses/"+studentCode),{code:studentCode,answers,submittedAt:serverTimestamp(),surveyVersion:"2026-2027-v1"});
  msg.textContent=en?"Your response was received successfully.":"تم استلام إجابتك بنجاح.";
  const surveyForm=document.querySelector("#survey-form");surveyForm.hidden=true;
  const thanks=document.createElement("section");thanks.className="form-card";
  const heading=document.createElement("h2");heading.textContent=en?"Thank you for participating!":"شكرًا لمشاركتك!";
  const note=document.createElement("p");note.textContent=en?"Your answers have been sent successfully. You may now close this page.":"تم إرسال إجاباتك ورقم الدخول الخاص بك إلى إدارة الدراسة بنجاح. نقدر وقتك ومشاركتك، ويمكنك الآن إغلاق الصفحة.";
  thanks.append(heading,note);document.querySelector(".survey-shell").append(thanks);
  sessionStorage.removeItem("sv_access_code");
 }catch(err){
  if(btn)btn.disabled=false;
  console.error("Survey submission failed:",err);
  const errCode=String(err?.code||"");
  if(errCode==="PERMISSION_DENIED"||errCode==="database/permission-denied"){
   msg.textContent=en
    ?"Firebase rejected saving the response. The administrator must check the published Realtime Database rules. Do not try another code yet."
    :"رفض Firebase حفظ الإجابات. يجب على مسؤول الدراسة مراجعة قواعد Realtime Database المنشورة. لا تستخدم رقمًا آخر الآن.";
  }else if(errCode==="auth/admin-restricted-operation"||errCode==="auth/operation-not-allowed"){
   msg.textContent=en
    ?"The temporary anonymous session was rejected by Firebase. Check that Anonymous sign-in is enabled."
    :"Firebase رفض جلسة المشاركة المؤقتة. راجع تفعيل تسجيل الدخول المجهول (Anonymous).";
  }else{
   msg.textContent=en
    ?"The response could not be saved due to a technical error ("+(errCode||err?.message||"unknown")+"). Please contact the study administrator."
    :"تعذر حفظ الإجابات بسبب خطأ تقني ("+(errCode||err?.message||"غير معروف")+"). تواصل مع مسؤول الدراسة.";
  }
 }
});