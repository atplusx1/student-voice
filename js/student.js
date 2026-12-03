import {firebaseConfig} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {getAuth,signInAnonymously} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {getDatabase,ref,get} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const form=document.querySelector("#access-form"),msg=document.querySelector("#access-message");
if(!form||!msg){console.error("STUDENT VOICE: access form or message element is missing.");throw new Error("صفحة الدخول غير مكتملة؛ أعد تحميل الصفحة.");}
const say=(ar,en)=>{msg.textContent=document.documentElement.lang==="en"?en:ar;};

form.addEventListener("submit",async e=>{
 e.preventDefault();
 const code=document.querySelector("#access-code").value.trim().toUpperCase();
 if(!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{20}$/.test(code)){say("رقم الدخول يجب أن يتكون من 20 حرفًا/رقمًا. راجع الرمز الذي استلمته.","The access code must contain exactly 20 valid characters.");return;}
 const btn=form.querySelector("button");if(btn)btn.disabled=true;
 say("جارٍ التحقق من رقم الدخول…","Checking access code…");
 try{
  // Students use temporary anonymous Firebase authentication; no student account is created.
  if(!auth.currentUser) await signInAnonymously(auth);
  const snap=await get(ref(db,"accessCodes/"+code));
  if(snap.val()!==true)throw new Error("STUDENT_VOICE_INVALID_CODE");
  sessionStorage.setItem("sv_access_code",code);
  location.href="survey.html";
 }catch(err){
  console.error("STUDENT VOICE access error:",err);
  const codeErr=String(err?.code||"");
  let ar="تعذر التحقق من الرمز. ";
  let en="Could not verify the access code. ";
  if(codeErr==="auth/operation-not-allowed"){
   ar+="يجب تفعيل تسجيل الدخول المجهول (Anonymous) من Firebase Authentication.";
   en+="Enable Anonymous sign-in in Firebase Authentication.";
  }else if(codeErr==="PERMISSION_DENIED"||codeErr==="database/permission-denied"){
   ar+="Firebase رفض القراءة. راجع نشر قواعد Realtime Database وصلاحية قراءة accessCodes/$code.";
   en+="Firebase denied the database read. Check the published Realtime Database rules for accessCodes/$code.";
  }else if(err?.message==="STUDENT_VOICE_INVALID_CODE"){
   ar+="الرقم غير موجود أو غير مفعّل أو سبق استخدامه. راجع مسؤول الدراسة.";
   en+="The code does not exist, is inactive, or has already been used.";
  }else if(codeErr.startsWith("auth/")){
   ar+="خطأ مصادقة Firebase: "+codeErr;
   en+="Firebase authentication error: "+codeErr;
  }else{
   ar+="خطأ تقني ("+(codeErr||err?.message||"UNKNOWN_ERROR")+"). افتح Console لمعرفة التفاصيل.";
   en+="Technical error ("+(codeErr||err?.message||"UNKNOWN_ERROR")+"). Check the browser console for details.";
  }
  say(ar,en);
  if(btn)btn.disabled=false;
 }
});
