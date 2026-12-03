import {apiBaseUrl} from "./config.js";
const form=document.querySelector("#access-form"),msg=document.querySelector("#access-message");
const say=(ar,en)=>{msg.textContent=document.documentElement.lang==="en"?en:ar;};
form.addEventListener("submit",async e=>{
 e.preventDefault();const code=document.querySelector("#access-code").value.trim();if(!code)return;
 if(!apiBaseUrl){say("خدمة التحقق الآمنة لم تُربط بعد. لم يتم إرسال الرمز أو تخزينه.","Secure code verification is not connected yet. Your code was not sent or stored.");return;}
 say("جارٍ التحقق…","Verifying…");
 try{const r=await fetch(apiBaseUrl+"/student/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code})});const d=await r.json();if(!r.ok||!d.ok||!d.sessionToken)throw Error(d.message||(document.documentElement.lang==="en"?"Code verification failed.":"تعذر التحقق من الرمز."));sessionStorage.setItem("sv_session",d.sessionToken);location.href="survey.html";}
 catch(err){say(err.message||"حدث خطأ. حاول مجددًا.","An error occurred. Please try again.");}
});
