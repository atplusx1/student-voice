// Run locally only. NEVER upload or share service-account.json.
const admin=require("firebase-admin");
const crypto=require("crypto");
const fs=require("fs");
const key=require("./service-account.json");
admin.initializeApp({
 credential:admin.credential.cert(key),
 databaseURL:"https://student-voice-2026-default-rtdb.europe-west1.firebasedatabase.app"
});
const count=Math.max(1,Math.min(500,Number(process.argv[2])||500));
const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function makeCode(){
 let value="";
 for(let i=0;i<20;i++) value+=alphabet[crypto.randomInt(alphabet.length)];
 return value;
}
(async()=>{
 const rows=["code"];
 for(let i=0;i<count;i++){
  const code=makeCode();
  const email=code.toLowerCase()+"@student-voice-2026.firebaseapp.com";
  await admin.auth().createUser({email,password:code,disabled:false});
  rows.push(code);
 }
 fs.writeFileSync("student-codes.csv",String.fromCharCode(0xFEFF)+rows.join(String.fromCharCode(10)),"utf8");
 console.log("Created "+count+" student accounts. Codes saved to student-codes.csv. Keep it private.");
 process.exit(0);
})().catch(error=>{console.error("Provisioning failed:",error.message);process.exit(1);});
