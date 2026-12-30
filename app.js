const $=id=>document.getElementById(id);
const all=(q,f)=>document.querySelectorAll(q).forEach(f);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const icon=n=>{const t=document.createElement("template");t.innerHTML=`<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;return t.content.firstChild};
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const say=(d,o)=>d.toLocaleDateString("it-IT",o);
const LONG={weekday:"long",day:"numeric",month:"long"};

/* Movimento: ingresso a cascata, spento se il dispositivo chiede meno animazioni */
const still=matchMedia("(prefers-reduced-motion:reduce)");
function enter(nodes,x=0,y=18){
  if(still.matches)return;
  [...nodes].forEach((n,i)=>n.animate(
    [{opacity:0,transform:`translate(${x}px,${y}px) scale(.98)`},{opacity:1,transform:"none"}],
    {duration:300,delay:Math.min(i,6)*25,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"}));
}

// numeri che scorrono dal valore precedente a quello nuovo
function count(id,to){
  const n=$(id), from=+n.textContent||0;
  n.dataset.to=to;
  if(from===to||still.matches||document.hidden){n.textContent=to;return}
  const t0=performance.now();
  requestAnimationFrame(function step(t){
    if(+n.dataset.to!==to)return;
    const p=Math.min(1,Math.max(0,(t-t0)/340));
    n.textContent=Math.round(from+(to-from)*(1-(1-p)**3));
    if(p<1)requestAnimationFrame(step);
  });
}
const pop=n=>{if(n&&!still.matches)n.animate([{transform:"scale(.7)"},{transform:"scale(1.15)"},{transform:"none"}],{duration:320,easing:"ease-out"})};

/* Navigazione */
const SCREENS=["home","gym","cal"];
let screen="home";
function show(id,goTo){
  const from=SCREENS.indexOf(screen), to=SCREENS.indexOf(id);
  if(id==="cal"&&id!==screen){sel=goTo||iso(new Date());view=firstOf(new Date(sel+"T12:00"));skipping=false}
  screen=id;
  SCREENS.forEach(s=>$(s).hidden=s!==id);
  const nav=document.querySelector("nav");
  nav.style.setProperty("--at",to);
  nav.querySelectorAll("button").forEach(b=>b.dataset.go===id?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  if(id==="cal"){calFill();dayFill()}
  if(id==="home")loadBar();
  if(from!==to){$("main").scrollTop=0;pop(nav.querySelector("[aria-current] svg"));enter(id==="gym"?[...$("gym").children].filter(c=>c.id!=="list").concat(...$("list").children):$(id).children,Math.sign(to-from)*28,0)}
}
all("[data-go]",b=>b.onclick=()=>show(b.dataset.go));

/* Palestra */
let week=LS.get("week",0), day=LS.get("day",0);
const docId=(w,d)=>"w"+w+"-d"+d;
const kilos=(w,d,i)=>store.get(docId(w,d),key(d,i))??(w===1?DAYS[d][i][3]||"":"");
const filled=(w,d)=>DAYS[d].filter((r,i)=>String(kilos(w,d,i)).trim()).length;
const lastWeek=()=>Math.max(1,...store.docs().map(k=>+(/^w(\d+)-/.exec(k)?.[1]||1)));
function prevKilos(w,d,i){for(let p=w-1;p>0;p--){const v=kilos(p,d,i);if(v)return v}return ""}

// "Lat machine (presa larga)" diventa nome + dettaglio
const split=name=>{const [,a,b]=/^(.*?)(?: \((.*)\))?$/.exec(name);return [a,b]};
function build(){
  $("list").replaceChildren(...DAYS[day].map((r,i)=>{
    const [name,how]=split(r[0]), secs=parseInt(r[2]);
    const card=el("div","ex"), top=el("div","top"), txt=el("div"), label=el("label","",name), tick=el("span","tick");
    const line=el("div","line"), field=el("div","edit"), n=el("input"), rest=el("button","rest");
    label.htmlFor=n.id="r"+i;n.autocomplete="off";n.enterKeyHint="done";n.dataset.f=key(day,i);
    tick.append(icon("ok"));txt.append(label,el("p","sub",r[1]+(how?" · "+how:"")));top.append(txt,tick);
    rest.append(icon("time"),r[2]);rest.dataset.rest=name;rest.setAttribute("aria-label",`Avvia recupero di ${secs} secondi, ${name}`);
    rest.onclick=()=>startRest(name,secs);
    field.append(n,icon("pen"));line.append(field,rest);card.append(top,line);
    return card;
  }));
  fill();restMarks();
}
// aggiorna i valori senza toccare il campo in cui si sta scrivendo
function fill(){
  const w=week||1;
  $("wk").textContent="Settimana "+w;$("prev").disabled=w<=1;
  $("seg").style.setProperty("--at",day);
  all("[data-d]",b=>b.setAttribute("aria-pressed",+b.dataset.d===day));
  DAYS[day].forEach((r,i)=>{
    const n=$("r"+i), last=prevKilos(w,day,i);
    n.placeholder=last?"Ultima: "+last:/^Plank/.test(r[0])?"Secondi":"Chili";
    if(n!==document.activeElement)n.value=kilos(w,day,i);
  });
  if($("peso")!==document.activeElement)$("peso").value=store.get("info","peso")??"";
  progress();
}
// un esercizio risulta completato quando esci dal campo, non alla prima cifra
function progress(celebrate){
  let n=0;const tot=DAYS[day].length;
  DAYS[day].forEach((r,i)=>{
    const f=$("r"+i), card=f.closest(".ex"), was=card.classList.contains("done"), has=!!String(kilos(week||1,day,i)).trim();
    const done=has&&(was||f!==document.activeElement);
    card.classList.toggle("done",done);if(done)n++;
    if(done&&!was&&celebrate){
      pop(card.querySelector(".tick"));
      if(!still.matches)card.animate([{boxShadow:"0 0 0 0 var(--ink)"},{boxShadow:"0 0 0 3px var(--ink)"},{boxShadow:"0 0 0 0 var(--ink)"}],{duration:350});
    }
  });
  $("pbar").style.setProperty("--p",n/tot);
  $("ptext").textContent=n===tot?"Tutto segnato":n+" di "+tot+" segnati";
  if(n===tot&&celebrate)pop($("ptext"));
}
$("list").addEventListener("focusout",()=>setTimeout(()=>progress(true)));
function goWeek(n){
  document.activeElement?.blur();
  week=Math.max(1,(week||1)+n);LS.set("week",week);fill();enter([$("wk"),...$("list").children],n*28,0);
}
$("prev").onclick=()=>goWeek(-1);
$("next").onclick=()=>goWeek(1);
all("[data-d]",b=>b.onclick=()=>{
  const to=+b.dataset.d, dir=Math.sign(to-day);if(!dir)return;
  day=to;LS.set("day",day);build();enter($("list").children,dir*28,0);
});
$("list").onkeydown=e=>{if(e.key==="Enter"&&e.target.matches("input"))e.target.blur()};

/* Timer di recupero: conta sull'orario di fine, quindi resta giusto anche se cambi app */
let rest=LS.get("rest",null), audio=null, restLoop=0;
function startRest(name,secs){
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch(e){}
  rest={name,total:secs,end:Date.now()+secs*1000};LS.set("rest",rest);
  const fresh=$("timer").hidden;runRest();if(fresh)enter([$("timer")]);
}
function stopRest(){rest=null;LS.set("rest",null);clearInterval(restLoop);$("timer").hidden=true;$("timer").classList.remove("end");$("tsay").textContent="";restMarks()}
function restMarks(){all("[data-rest]",b=>b.classList.toggle("run",!!rest&&!rest.over&&b.dataset.rest===rest.name))}
function beep(){
  try{for(const at of [0,.25,.5]){
    const o=audio.createOscillator(), g=audio.createGain(), t=audio.currentTime+at;
    o.frequency.value=880;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);
    o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.2);
  }}catch(e){}
  try{navigator.vibrate?.([200,100,200])}catch(e){}
}
function runRest(){clearInterval(restLoop);$("timer").hidden=false;$("timer").classList.remove("end");$("tplus").hidden=false;$("tsay").textContent="";restMarks();restTick();restLoop=setInterval(restTick,250)}
function restTick(){
  if(!rest)return;
  const ms=rest.end-Date.now(), s=Math.ceil(ms/1000);
  if(ms<-6000)return stopRest();
  if(ms<=0){
    if(!rest.over){rest.over=true;$("timer").classList.add("end");$("ttime").textContent="Vai";$("tname").textContent="recupero finito";$("tplus").hidden=true;$("tsay").textContent="Recupero finito";$("tbar").style.transform="scaleX(0)";restMarks();pop($("ttime"));beep()}
    return;
  }
  $("ttime").textContent=Math.floor(s/60)+":"+pad(s%60);$("tname").textContent=rest.name;
  $("tbar").style.transform=`scaleX(${Math.min(1,ms/(rest.total*1000))})`;
}
$("tplus").onclick=()=>{rest.end+=15000;rest.total=Math.max(rest.total,Math.ceil((rest.end-Date.now())/1000));LS.set("rest",rest);restTick();pop($("ttime"))};
$("tstop").onclick=stopRest;

/* Presenze */
const firstOf=d=>new Date(d.getFullYear(),d.getMonth(),1);
const planned=d=>PLAN.includes(d.getDay());
const mark=id=>store.get("cal-"+id.slice(0,7),id.slice(8))||"";
// quale allenamento e quali pesi appartengono a un giorno: "settimana-allenamento"
const getLog=id=>{const m=/^(\d+)-([012])$/.exec(store.get("log-"+id.slice(0,7),id.slice(8))||"");return m&&{w:+m[1],k:+m[2]}};
const setLog=(id,w,k)=>store.edit("log-"+id.slice(0,7),id.slice(8),w+"-"+k);
const monday=d=>plus(d,-((d.getDay()+6)%7));
const weekGuess=id=>Math.max(1,(week||1)-Math.round((monday(new Date())-monday(new Date(id+"T00:00")))/6048e5));
const setMark=(id,v)=>{
  store.edit("cal-"+id.slice(0,7),id.slice(8),v);
  if(v==="ok"&&!getLog(id)){const k=PLAN.indexOf(new Date(id+"T12:00").getDay());setLog(id,weekGuess(id),k<0?day:k)}
  if(!v)store.edit("log-"+id.slice(0,7),id.slice(8),"");
  calFill();homeFill();
};
const stateOf=(v,d)=>v==="ok"?["ok","fatto"]:v?["no","saltato"]:planned(d)?["plan","in programma"]:["",""];
let view=firstOf(new Date()), sel=iso(new Date()), skipping=false;
function month(first){
  const out=[];
  for(let d=first;d.getMonth()===first.getMonth();d=plus(d,1))out.push({d,id:iso(d),v:mark(iso(d))});
  return out;
}
function calFill(){
  const today=iso(new Date()), days=month(view), name=say(view,{month:"long",year:"numeric"});
  $("month").textContent=name;
  $("grid").replaceChildren(
    ...["L","M","M","G","V","S","D"].map(x=>el("span","",x)),
    ...Array.from({length:(view.getDay()+6)%7},()=>el("i")),
    ...days.map(({d,id,v})=>{
      const [cls,state]=stateOf(v,d);
      const b=el("button",cls+(id===today?" now":""),d.getDate());
      b.dataset.id=id;b.setAttribute("aria-label",[say(d,LONG),state,id===today?"oggi":""].filter(Boolean).join(", "));
      b.setAttribute("aria-pressed",id===sel);b.onclick=()=>pick(id);
      return b;
    }));
  cursor();
  const ok=days.filter(x=>x.v==="ok").length, no=days.filter(x=>x.v&&x.v!=="ok"), to=days.filter(x=>!x.v&&planned(x.d)&&x.id>=today).length;
  $("rname").textContent="Riepilogo di "+say(view,{month:"long"});
  count("rOk",ok);count("rNo",no.length);count("rTo",to);
  [ok,no.length,to].forEach((n,i)=>{const p=$("split").children[i];p.style.setProperty("--f",n);p.hidden=!n});
  $("split").hidden=!(ok+no.length+to);
  $("misses").replaceChildren(...no.map(({d,id,v})=>{
    const b=el("button","miss");b.append(el("b","",say(d,{weekday:"short",day:"numeric"})),el("span","",v.slice(3)));
    b.onclick=()=>pick(id);return b;
  }));
}
// l'anello di selezione scorre da un giorno all'altro
function cursor(){
  const c=$("cursor"), cell=$("grid").querySelector(`[data-id="${sel}"]`);
  if(!cell||!cell.offsetWidth){c.style.opacity=0;return}
  const size=cell.offsetWidth+6, first=c.style.opacity!=="1";
  if(first)c.style.transition="none";
  c.style.width=c.style.height=size+"px";
  c.style.transform=`translate(${cell.offsetLeft-3}px,${cell.offsetTop-3}px)`;
  if(first){c.offsetWidth;c.style.transition=""}
  c.style.opacity=1;
}
new ResizeObserver(cursor).observe($("grid"));
function pick(id){
  sel=id;skipping=false;calFill();dayFill();enter([$("detail")],0,12);
  pop($("grid").querySelector(`[data-id="${id}"]`));
  $("detail").scrollIntoView({block:"nearest",behavior:still.matches?"auto":"smooth"});
}
function goMonth(n){
  const old=$("grid").cloneNode(true), box=$("gridbox");
  view=new Date(view.getFullYear(),view.getMonth()+n,1);
  const days=month(view), today=iso(new Date());
  sel=(days.find(x=>x.id===today)||days.find(x=>x.v)||days.find(x=>planned(x.d))).id;skipping=false;
  $("cursor").style.opacity=0;calFill();dayFill();
  if(still.matches)return;
  box.querySelectorAll(".old").forEach(x=>x.remove());
  old.removeAttribute("id");old.classList.add("old");old.inert=true;box.append(old);
  const o={duration:300,easing:"cubic-bezier(.2,.8,.2,1)"};
  old.animate([{opacity:1},{opacity:0,transform:`translateX(${n*-60}px)`}],{...o,fill:"forwards"}).onfinish=()=>old.remove();
  $("grid").animate([{opacity:0,transform:`translateX(${n*60}px)`},{opacity:1,transform:"none"}],o);
  enter([$("month")],n*28,0);enter([$("detail"),$("recap")],0,10);
}
$("mprev").onclick=()=>goMonth(-1);
$("mnext").onclick=()=>goMonth(1);

/* Dettaglio del giorno */
function dayFill(){
  const d=new Date(sel+"T12:00"), v=mark(sel), today=iso(new Date()), future=sel>today, missed=v.startsWith("no:"), ask=!future&&(missed||skipping);
  const log=getLog(sel), slot=PLAN.indexOf(d.getDay()), done=v==="ok";
  $("dname").textContent=say(d,LONG);
  $("dstate").textContent=done?(log?DAY_NAMES[log.k]+" completato":"Allenamento completato, scegli quale"):missed?"Saltato: "+v.slice(3):slot<0?"Giorno di riposo":future||sel===today?"In programma: "+DAY_NAMES[slot]:"Era previsto "+DAY_NAMES[slot]+", non ancora segnato";
  $("choice").hidden=future;
  $("nope").hidden=slot<0&&!missed;
  $("yes").setAttribute("aria-pressed",done&&!skipping);
  $("nope").setAttribute("aria-pressed",ask);
  const opening=$("whybox").hidden&&ask;
  $("whybox").hidden=!ask;
  if(opening)enter($("whybox").children);
  if($("why")!==document.activeElement)$("why").value=missed?v.slice(3):"";
  all("#chips button",b=>b.setAttribute("aria-pressed",missed&&v.slice(3)===b.textContent));
  $("hint").textContent=missed?"Motivo salvato.":"Il motivo è obbligatorio: senza, il giorno non viene segnato.";
  const k=done?log?.k:slot<0||missed||ask?undefined:slot;
  $("workbox").hidden=!done&&k===undefined;$("kind").hidden=!done;$("wrow").hidden=!done||!log;
  $("kind").style.setProperty("--at",k??0);$("kind").querySelector(".thumb").hidden=k===undefined;
  all("[data-k]",b=>b.setAttribute("aria-pressed",+b.dataset.k===k));
  $("wnum").textContent=log?.w??"";$("wless").disabled=(log?.w??1)<=1;
  $("work").replaceChildren(...(k===undefined?[]:DAYS[k]).map((r,i)=>{
    const li=el("li");li.append(el("span","",split(r[0])[0]),el("b","",done?kilos(log.w,k,i)||"–":r[1]));return li;
  }));
}
all("[data-k]",b=>b.onclick=()=>{setLog(sel,getLog(sel)?.w??weekGuess(sel),+b.dataset.k);dayFill();enter($("work").children,0,8)});
const shiftWeek=n=>{const l=getLog(sel);setLog(sel,Math.max(1,l.w+n),l.k);dayFill();enter($("work").children,n*16,0)};
$("wless").onclick=()=>shiftWeek(-1);
$("wmore").onclick=()=>shiftWeek(1);
function why(text){skipping=true;setMark(sel,text.trim()?"no:"+text:"");dayFill()}
const popDay=()=>pop($("grid").querySelector(`[data-id="${sel}"]`));
$("yes").onclick=()=>{
  const was=mark(sel)==="ok"&&!skipping;
  skipping=false;setMark(sel,was?"":"ok");dayFill();
  if(!was){popDay();enter([$("workbox")])}
};
$("nope").onclick=()=>{skipping=true;if(mark(sel)==="ok")setMark(sel,"");dayFill();$("detail").scrollIntoView({block:"nearest",behavior:still.matches?"auto":"smooth"})};
$("chips").append(...REASONS.map(r=>{const b=el("button","",r);b.onclick=()=>{why(r);popDay()};return b}));

/* Home */
function drawBar(){
  // tre coppie di dischi, dal più grande vicino al centro
  const P=[[92,30,150],[59,28,122],[31,24,92]];
  const pair=([x,w,h],n,cls,attr)=>["l","r"].map(s=>`<rect class="${cls} ${s}" style="--n:${n}" x="${s==="l"?x:400-x-w}" y="${95-h/2}" width="${w}" height="${h}" rx="7" ${attr}/>`).join("");
  $("bar").innerHTML=`<defs>
    <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#bdbdbd"/><stop offset="1" stop-color="#5c5c5c"/></linearGradient>
    <linearGradient id="iron" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#dedede"/><stop offset="1" stop-color="#8c8c8c"/></linearGradient></defs>
    <g id="lift"><rect x="0" y="89" width="400" height="12" rx="3" fill="url(#steel)"/>
    ${P.map(([x,w,h],n)=>pair([x+1.5,w-3,h-3],n,"slot",'fill="#1d1d1d" stroke="#8a8a8a" stroke-width="1.5" stroke-dasharray="4 5"')).join("")}
    ${P.map((p,n)=>pair(p,n,"plate off",'fill="url(#iron)"')).join("")}
    <rect x="124" y="82" width="9" height="26" rx="3" fill="url(#steel)"/><rect x="267" y="82" width="9" height="26" rx="3" fill="url(#steel)"/></g>`;
}
// i dischi entrano uno alla volta e il bilanciere cede un po' sotto il peso
let plates=0;
function setPlates(n){all("#bar .plate",p=>p.classList.toggle("off",+p.style.getPropertyValue("--n")>=n))}
function loadBar(){
  if(!store.ready||still.matches||!plates)return setPlates(plates);
  setPlates(0);$("bar").getBoundingClientRect();
  setTimeout(()=>{setPlates(plates);
    $("lift").animate([{transform:"none"},{transform:"translateY(5px)"},{transform:"translateY(-2px)"},{transform:"none"}],{duration:350,delay:120+plates*90,easing:"ease-out"})},180);
}
function homeFill(){
  const now=new Date(), id=iso(now), today=mark(id), mon=monday(now);
  let n=0;for(let i=0;i<7;i++)if(mark(iso(plus(mon,i)))==="ok")n++;
  $("today").textContent=say(now,LONG).replace(/^./,c=>c.toUpperCase());
  $("hello").textContent=today==="ok"?"Allenamento fatto":today?"Oggi hai saltato":planned(now)?"Oggi ci si allena":"Oggi riposo";
  $("quick").hidden=!store.ready||!!today||!planned(now);
  $("wcount").textContent=n>=3?"Settimana completa":n+" di 3 questa settimana";
  $("bar").setAttribute("aria-label",n+" allenamenti su 3 questa settimana");
  if(store.ready&&n!==plates){plates=n;if(screen==="home")loadBar()}
  $("days7").replaceChildren(...Array.from({length:7},(x,i)=>{
    const d=plus(mon,i), did=iso(d), [cls,state]=stateOf(mark(did),d), b=el("button");
    b.append("LMMGVSD"[i],el("i",cls+(did===id?" now":""),d.getDate()));
    b.setAttribute("aria-label",[say(d,LONG),state].filter(Boolean).join(", "));b.onclick=()=>show("cal",did);
    return b;
  }));
  const m=month(firstOf(now));
  count("sOk",m.filter(x=>x.v==="ok").length);
  count("sNo",m.filter(x=>x.v&&x.v!=="ok").length);
  // di fila: allenamenti fatti senza saltare un giorno in programma; oggi conta solo se segnato
  let row=0;
  for(let i=0;i<730;i++){const d=plus(now,-i), v=mark(iso(d));if(v==="ok")row++;else if(v||(i&&planned(d)))break}
  count("sRow",row);
  const w=week||1;
  $("dGym").textContent=`Settimana ${w}, ${DAY_NAMES[day]}: ${filled(w,day)} di ${DAYS[day].length}`;
  $("dBar").style.setProperty("--p",filled(w,day)/DAYS[day].length);
  let next=now;while(!planned(next)||mark(iso(next)))next=plus(next,1);
  $("dCal").textContent=iso(next)===id?"Prossimo: oggi":"Prossimo: "+say(next,{weekday:"long",day:"numeric"});
}
$("quick").onclick=()=>{setMark(iso(new Date()),"ok");pop($("days7").querySelector(".now"))};

/* Collegamento ai dati */
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="why")why(t.value);
  else if(t.id==="peso")store.edit("info","peso",t.value);
  else if(t.dataset.f){store.edit(docId(week||1,day),t.dataset.f,t.value);progress();homeFill()}
});
store.onStatus=()=>{
  const [s,text]=store.failed?["fail","Memoria non disponibile: non sto salvando"]:!store.ready?["work","Carico i tuoi dati"]:Object.keys(store.pend).length?["work","Salvataggio"]:["ok","Salvato"];
  $("status").dataset.s=s;if($("status").textContent!==text)$("status").textContent=text;
  document.body.classList.toggle("loading",!store.ready&&!store.failed);
};
store.onData=first=>{
  if(first&&!week)week=lastWeek();
  fill();calFill();dayFill();homeFill();
};
// a mezzanotte o al ritorno nell'app la data va ricalcolata
document.addEventListener("visibilitychange",()=>{if(!document.hidden){homeFill();calFill();dayFill();if(rest)restTick()}});

drawBar();build();calFill();homeFill();show("home");if(rest){if(rest.end>Date.now()){delete rest.over;runRest()}else stopRest()}
enter($("home").children);
store.connect();
