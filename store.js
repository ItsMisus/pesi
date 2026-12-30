// Salvataggio: tutto resta sul telefono, nella memoria di questa app.
const LS={
  get(k,d){try{return JSON.parse(localStorage.getItem("diario_"+k))??d}catch(e){return d}},
  set(k,v){try{localStorage.setItem("diario_"+k,JSON.stringify(v));return true}catch(e){return false}}
};
const store={
  data:LS.get("dati",{}), pend:{}, ready:false, failed:false,
  onData(){}, onStatus(){},
  get(doc,f){return this.data[doc]?.[f]},
  docs(){return Object.keys(this.data)},
  save(){this.failed=!LS.set("dati",this.data);this.onStatus()},
  edit(doc,f,v){(this.data[doc]??={})[f]=v;this.save()},
  // i dati importati si aggiungono a quelli presenti; se coincidono, vince il backup
  merge(docs){for(const [d,fields] of Object.entries(docs))this.data[d]={...this.data[d],...fields};this.save();this.onData()},
  connect(){this.ready=true;this.save();this.onData(true);navigator.storage?.persist?.().catch(()=>{})}
};
