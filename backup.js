// Backup: un file .json da salvare in File o iCloud.
const bsay=t=>$("bstate").textContent=t;
const last=LS.get("backup",null);
bsay(last?"Ultimo: "+say(new Date(last),{day:"numeric",month:"long"}):"I dati sono solo su questo telefono: esportali ogni tanto.");
$("bout").onclick=async()=>{
  const text=JSON.stringify({app:"diario-pesi",versione:1,dati:store.data},null,1);
  const file=new File([text],"backup-pesi-"+iso(new Date())+".json",{type:"application/json"});
  try{
    if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});
    else{const a=el("a");a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
    LS.set("backup",Date.now());bsay("Backup esportato.");
  }catch(e){bsay(e.name==="AbortError"?"Backup annullato.":"Backup non riuscito, riprova.")}
};
$("bin").onclick=()=>$("bfile").click();
$("bfile").onchange=async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;
  try{
    const j=JSON.parse(await f.text()), clean={};
    if(j.app!=="diario-pesi")throw 0;
    for(const [d,fields] of Object.entries(j.dati)){
      if(!/^(info|w\d+-d[0-2]|(cal|log)-\d{4}-\d\d)$/.test(d))continue;
      clean[d]=Object.fromEntries(Object.entries(fields).filter(([k,v])=>/^\w+$/.test(k)&&typeof v==="string"));
    }
    store.merge(clean);week=lastWeek();LS.set("week",week);fill();homeFill();
    bsay("Dati importati.");pop($("bstate"));
  }catch(err){bsay("Questo file non è un backup di Diario pesi.")}
};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
