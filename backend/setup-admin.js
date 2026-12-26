const fs=require("node:fs");
const crypto=require("node:crypto");
const readline=require("node:readline");
const path=".env";
const rl=readline.createInterface({input:process.stdin,output:process.stdout});
rl.question("Create a strong admin password (at least 12 characters): ",password=>{
 if(password.length<12||password.length>256){console.log("Password must be 12 to 256 characters.");rl.close();process.exitCode=1;return;}
 const salt=crypto.randomBytes(16).toString("hex");
 const hash=crypto.scryptSync(password,salt,64).toString("hex");
 const secret=crypto.randomBytes(48).toString("hex");
 let env=fs.existsSync(path)?fs.readFileSync(path,"utf8"):"";
 env=env.split(/\r?\n/).filter(l=>!/^ADMIN_(PASSWORD_HASH|JWT_SECRET)=/.test(l)).join("\n").trimEnd();
 fs.writeFileSync(path,env+"\nADMIN_PASSWORD_HASH="+salt+":"+hash+"\nADMIN_JWT_SECRET="+secret+"\n");
 console.log("Admin credentials configured. Restart the backend.");rl.close();
});
