import {apiBaseUrl} from "./config.js";
const qs=[
["هل تعرف الدور الأساسي للاتحادات الطلابية داخل المدرسة؟",["أعرفه جيدًا","لدي معرفة متوسطة","سمعت عنها فقط","لا أعرف"]],
["هل سبق لك المشاركة في نشاط نظمه اتحاد الطلاب؟",["نعم، أكثر من مرة","نعم، مرة واحدة","لا، لكن أرغب","لا"]],
["إلى أي مدى تشعر أن رأي الطلاب مسموع في المدرسة؟",["بدرجة كبيرة","بدرجة متوسطة","بدرجة قليلة","غير مسموع"]],
["ما أهم دور ينبغي أن يقوم به اتحاد الطلاب؟",["تمثيل آراء الطلاب","تنظيم الأنشطة","حل المشكلات","تنمية القيادة"]],
["هل تتيح الأنشطة المدرسية فرصًا متكافئة للطلاب؟",["دائمًا","غالبًا","أحيانًا","نادرًا"]],
["ما المهارة الأهم التي ينبغي أن يكتسبها عضو الاتحاد؟",["القيادة","الحوار والإقناع","العمل الجماعي","حل المشكلات"]],
["هل ترى أن الحوار واحترام الاختلاف من أساسيات المواطنة؟",["بشدة","إلى حد ما","قليلًا","لا أرى ذلك"]],
["ما مدى اعتزازك بالهوية والثقافة المصرية؟",["كبير جدًا","كبير","متوسط","أحتاج معرفة أكبر"]],
["هل يمكن الانفتاح على ثقافات العالم مع الحفاظ على الهوية؟",["نعم بالتأكيد","نعم مع الوعي والانتقاء","لست متأكدًا","لا"]],
["ما المجال العالمي الذي تود التعرف إليه أكثر؟",["التكنولوجيا والابتكار","الثقافات واللغات","العلوم والبيئة","المواطنة وحقوق الإنسان"]],
["هل تتحقق من صحة المعلومات قبل نشرها على الإنترنت؟",["دائمًا","غالبًا","أحيانًا","نادرًا"]],
["ما مدى أهمية الأمان والخصوصية الرقمية للطلاب؟",["ضرورية جدًا","مهمة","مهمة إلى حد ما","لا أعرف"]],
["هل ترغب في المشاركة في مبادرات تطوعية لخدمة المجتمع؟",["نعم جدًا","نعم","ربما","لا حاليًا"]],
["ما القضية المجتمعية الأقرب لاهتمامك؟",["البيئة والنظافة","التعليم","الصحة والوعي","التكافل الاجتماعي"]],
["هل تشجع المدرسة الطلاب على اقتراح مبادرات جديدة؟",["بشكل واضح","أحيانًا","بشكل محدود","لا أعرف"]],
["ما الطريقة الأفضل لعرض مقترحات الطلاب؟",["منصة إلكترونية","لقاءات مباشرة","صندوق مقترحات","ممثلون عن الفصول"]],
["هل تفضل العمل ضمن فريق لتنفيذ فكرة طلابية؟",["نعم جدًا","نعم","أفضل العمل الفردي","حسب طبيعة الفكرة"]],
["ما الذي قد يمنعك من المشاركة في أنشطة الاتحاد؟",["ضيق الوقت","عدم معرفة الفرص","الخجل أو ضعف الثقة","لا توجد عوائق"]],
["كيف يمكن قياس نجاح مبادرة طلابية؟",["عدد المشاركين","تحسن المشكلة","استمرار المبادرة","آراء المستفيدين"]],
["ما اقتراحك لتطوير دور الاتحادات الطلابية في إعداد طالب عالمي متجذر؟",null]
];
const host=document.querySelector("#questions");
qs.forEach((q,i)=>{const box=document.createElement("section");box.className="question";const title=document.createElement("div");title.className="qtitle";title.textContent=String(i+1)+". "+q[0];box.append(title);if(q[1]){const opts=document.createElement("div");opts.className="options";q[1].forEach(v=>{const l=document.createElement("label");l.className="option";const inp=document.createElement("input");inp.type="radio";inp.name="q"+(i+1);inp.value=v;inp.required=true;inp.addEventListener("change",progress);l.append(inp,document.createTextNode(v));opts.append(l);});box.append(opts);}else{const t=document.createElement("textarea");t.className="answer-textarea";t.name="q20";t.rows=4;t.maxLength=700;t.placeholder="اكتب اقتراحك (اختياري)…";t.addEventListener("input",progress);box.append(t);}host.append(box);});
function progress(){let n=0;qs.forEach((q,i)=>{const name="q"+(i+1);if(document.querySelector('input[name="'+name+'"]:checked')||(document.querySelector('[name="'+name+'"]')?.value||"").trim())n++;});document.querySelector("#progress-count").textContent=n+" من 20 سؤالًا";document.querySelector("#progress-bar").style.width=(n/20*100)+"%";}
document.querySelector("#clear-answers").addEventListener("click",()=>{document.querySelector("#survey-form").reset();progress();document.querySelector("#survey-message").textContent="تم مسح الإجابات من هذه الصفحة."});
document.querySelector("#survey-form").addEventListener("submit",async e=>{e.preventDefault();const msg=document.querySelector("#survey-message"),token=sessionStorage.getItem("sv_session");if(!token){msg.textContent="جلسة المشاركة غير موجودة. ارجع لصفحة الدخول وأعد التحقق.";return;}if(!apiBaseUrl){msg.textContent="خدمة الحفظ الآمنة لم تُجهز بعد. لم يتم إرسال أو حفظ أي إجابة.";return;}const answers={};qs.forEach((q,i)=>{const name="q"+(i+1);answers[name]=document.querySelector('input[name="'+name+'"]:checked')?.value||document.querySelector('[name="'+name+'"]')?.value||"";});msg.textContent="جارٍ إرسال الإجابات…";try{const r=await fetch(apiBaseUrl+"/student/submit",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({answers,surveyVersion:"2026-2027-v1"})});const d=await r.json();if(!r.ok||!d.ok)throw Error(d.message||"تعذر الإرسال.");sessionStorage.removeItem("sv_session");msg.textContent="شكرًا لمشاركتك. تم استلام إجاباتك.";}catch(err){msg.textContent=err.message||"حدث خطأ أثناء الإرسال.";}});