import {firebaseConfig} from "./config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {getAuth,signInAnonymously} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {getDatabase,ref,get} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const form=document.querySelector("#access-form"),msg=document.querySelector("#access-message");
const say=(ar,en)=>{msg.textContent=document.documentElement.lang==="en"?en:ar;};

form.addEventListener("submit",async e=>{
 e.preventDefault();
 const code=document.querySelector("#access-code").value.trim().toUpperCase();
 if(!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{20}$/.test(code)){say("رقم الدخول غير صحيح. راجع مسؤول الدراسة.","Invalid access code.");return;}
 const btn=form.querySelector('button[type="submit"]');btn.disabled=true;
 say("جارٍ التحقق من رقم الدخول…","Checking access code…");
 try{
  await signInAnonymously(auth);
  const snap=await get(ref(db,"accessCodes/"+code));
  if(snap.val()!==true)throw new Error("INVALID_CODE");
  sessionStorage.setItem("sv_access_code",code);
  location.href="survey.html";
 }catch(err){
  say("رقم الدخول غير صحيح أو لم يتم تفعيله. راجع مسؤول الدراسة.","This code is invalid or has not been activated.");
  btn.disabled=false;
 }
});