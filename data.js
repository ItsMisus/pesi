// Scheda: [esercizio, serie x ripetizioni, recupero, pesi iniziali, chiave di salvataggio]
// Le chiavi non vanno cambiate: collegano ogni esercizio ai pesi già salvati.
const DAYS=[
[["Panca piana con manubri","4 x 8-10","120 s"],["Lat machine (presa larga, barra al petto)","4 x 8-12","120 s"],["Shoulder press con manubri (da seduto)","3 x 8-10","90 s"],["Pulley basso (rematore seduto, triangolo)","3 x 10","90 s"],["Alzate laterali con manubri (in piedi)","3 x 12-15","60 s"],["Pushdown ai cavi (corda, tricipiti)","3 x 10-15","60 s"],["Curl bilanciere (in piedi, bicipiti)","3 x 8-10","60 s"],["Curl inverso barra EZ (presa prona)","2 x 12-15","60 s"]],
[["V-Squat","4 x 8-10","120 s"],["Leg extension (macchina)","3 x 10-12","90 s","","legext"],["Leg curl sdraiato (macchina)","4 x 10-12","90 s","","r3"],["Polpacci alla leg press (punte dei piedi)","4 x 12","60 s","","r4"],["Crunch ai cavi (in ginocchio, corda)","3 x 12-15","60 s","","r5"],["Plank (sugli avambracci)","3 x 40-60 s","60 s","","r6"],["Curl polsi bilanciere (palmi in su, su panca)","2 x 15","45 s","","r7"]],
[["Leg press (piedi al centro della pedana)","3 x 10-12","90 s"],["Panca inclinata con manubri (30 gradi)","3 x 10-12","90 s"],["Rematore con manubrio (appoggiato alla panca)","3 x 10","90 s"],["Alzate posteriori con manubri (busto inclinato)","3 x 12-15","60 s"],["Skullcrusher barra EZ (sdraiato su panca piana)","2 x 12-15","60 s"],["Curl con manubri alternati (da seduto)","3 x 10-12","60 s"],["Polpacci seduto (macchina)","3 x 15-20","60 s"],["Sollevamento gambe (sbarra o sui gomiti)","3 x 10-15","60 s"],["Curl a martello con manubri (da seduto)","2 x 12-15","45 s"]]];
const DAY_NAMES=["Upper","Lower","Full body"];
const PLAN=[1,3,5]; // lunedì, mercoledì, venerdì
const REASONS=["Stanchezza","Poco tempo","Studio","Non stavo bene","Poca voglia"];
const key=(d,i)=>DAYS[d][i][4]||"r"+i;
