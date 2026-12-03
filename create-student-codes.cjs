// Local-only provisioning script. Keep service-account.json private.
const admin=require("firebase-admin"),crypto=require("crypto"),fs=require("fs");
const key=require("./service-account.json");
admin.initializeApp({credential:admin.credential.cert(key),databaseURL:"https://student-voice-2026-default-rtdb.europe-west1.firebasedatabase.app"});
const count=Math.max(1,Math.min(500,Number(process.argv[2])||500));
const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function code(){let s="";for(let i=0;i<20;i++)s+=alphabet[crypto.randomInt(alphabet.length)];return s;}
(async()=>{const out=["code"];for(let i=0;i<count;i++){const c=code();await admin.auth().createUser({email:c.toLowerCase()+"@student-voice-2026.firebaseapp.com",password:c});out.push(c);}fs.writeFileSync("student-codes.csv","\\ufeff"+out.join("\\n"));console.log("Created "+count+" student accounts. Keep student-codes.csv private.");process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});
