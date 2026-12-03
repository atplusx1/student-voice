import {apiBaseUrl} from "./config.js";
const form=document.querySelector("#access-form"),msg=document.querySelector("#access-message");
const say=(ar,en)=>{msg.textContent=document.documentElement.lang==="en"?en:ar;};
form.addEventListener("submit",async e=>{
 e.preventDefault();
 const input=document.querySelector("#access-code"),code=input.value.trim();
 if(!code)return;
 // No client-side master code or localStorage/sessionStorage admin bypass.
 // Student verification remains disabled until a trusted server endpoint exists.
 if(!apiBaseUrl){
  say("لم يتم تفعيل التحقق الآمن بعد. لم يُرسل الرمز ولم تُحفظ أي بيانات. تواصل مع مسؤول الدراسة.","Secure verification is not enabled yet. Your code was not sent and no data was saved. Please contact the study coordinator.");
  return;
 }
 say("جارٍ التحقق…","Verifying…");
 try{
  const r=await fetch(apiBaseUrl+"/student/verify",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({code})
  });
  const d=await r.json();
  if(!r.ok||!d.ok||!d.sessionToken)throw Error(d.message||(document.documentElement.lang==="en"?"Code verification failed.":"تعذر التحقق من الرمز."));
  sessionStorage.setItem("sv_session",d.sessionToken);
  location.href="survey.html";
 }catch(err){
  say(err.message||"حدث خطأ. حاول مجددًا.","An error occurred. Please try again.");
 }
});
