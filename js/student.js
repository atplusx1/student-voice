import {firebaseConfig} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {getAuth,signInWithEmailAndPassword} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
const app=initializeApp(firebaseConfig),auth=getAuth(app);
const form=document.querySelector("#access-form"),msg=document.querySelector("#access-message");
const say=(ar,en)=>{msg.textContent=document.documentElement.lang==="en"?en:ar;};
form.addEventListener("submit",async e=>{
 e.preventDefault();
 const code=document.querySelector("#access-code").value.trim().toUpperCase();
 if(!/^[A-Z2-9]{20}$/.test(code)){say("رمز المشاركة غير صحيح. راجع مسؤول الدراسة.","Invalid access code. Contact the study coordinator.");return;}
 say("جارٍ التحقق…","Verifying…");
 try{
  await signInWithEmailAndPassword(auth,code.toLowerCase()+"@student-voice-2026.firebaseapp.com",code);
  location.href="survey.html";
 }catch(err){say("تعذر التحقق من الرمز. تأكد من كتابته بشكل صحيح.","Code verification failed. Check the code and try again.");}
});
