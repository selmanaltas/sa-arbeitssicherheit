// sa Arbeitssicherheit – eigenständige PWA, Start: node server.mjs (nutzt PORT von Render)
import http from 'node:http';

const HTML = String.raw`<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>sa Arbeitssicherheit</title><link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#1f4d3a"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="sa Arbeitssicherheit">
<style>
:root{--g:#1f4d3a;--a:#2b2f33;--l:#f3f5f4;--r:#c0392b;--o:#e67e22;--ok:#2e8b57}
*{box-sizing:border-box}body{margin:0;font:17px -apple-system,Helvetica,Arial,sans-serif;color:var(--a);background:var(--l)}
nav{display:flex;gap:6px;background:var(--g);padding:10px env(safe-area-inset-right) 10px env(safe-area-inset-left);position:sticky;top:0;z-index:5}
nav button{flex:1;background:none;border:0;color:#fff;padding:14px 6px;font-size:16px;border-radius:10px}
nav button.on{background:#fff;color:var(--g);font-weight:700}
main{max-width:960px;margin:0 auto;padding:16px}h1{font-size:24px;color:var(--g);margin:6px 0 14px}
.card{background:#fff;border-radius:14px;padding:16px;margin-bottom:12px;box-shadow:0 1px 3px #0002}
.row{display:flex;gap:10px;flex-wrap:wrap}.row>*{flex:1;min-width:200px}
label{display:block;font-size:14px;color:#555;margin:8px 0 3px}
input,select,textarea{width:100%;font:inherit;padding:12px;border:1px solid #bbb;border-radius:10px;background:#fff}
textarea{min-height:90px}
.b{background:var(--g);color:#fff;border:0;border-radius:12px;padding:14px 18px;font-size:17px;margin:4px 4px 4px 0;min-height:48px}
.b.s{background:#fff;color:var(--g);border:2px solid var(--g)}.b.d{background:var(--r)}
.t{display:inline-block;padding:3px 10px;border-radius:20px;color:#fff;font-size:13px;margin-right:4px}
.red{background:var(--r)}.grn{background:var(--ok)}.org{background:var(--o)}.gry{background:#666}
.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:8px}
.k div{background:var(--l);border-radius:10px;padding:8px;text-align:center;font-size:13px}.k b{display:block;font-size:22px}
img.ph{max-width:100%;max-height:200px;border-radius:8px}.hint{font-size:13px;color:#666}
#toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--a);color:#fff;padding:12px 20px;border-radius:12px;display:none;z-index:9;max-width:90%}
</style></head><body><div id="app"></div><div id="toast"></div>
<script>
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const today=()=>new Date().toLocaleDateString('sv');
const dde=d=>d?d.split('-').reverse().join('.'):'';
let db={customers:[],protocols:[],me:{name:'',contact:''}},S={v:'dash',flt:'all'};
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3500)}
/* Speicher: IndexedDB (nur dieses Gerät) */
const idb=()=>new Promise((res,rej)=>{const q=indexedDB.open('sa',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
async function load(){try{const d=await idb();const v=await new Promise(r=>{const g=d.transaction('k').objectStore('k').get('db');g.onsuccess=()=>r(g.result);g.onerror=()=>r(null)});if(v)db=v}catch(e){toast('Speicher nicht verfügbar')}}
let st;function save(){clearTimeout(st);st=setTimeout(async()=>{try{const d=await idb();d.transaction('k','readwrite').objectStore('k').put(db,'db')}catch(e){toast('Speichern fehlgeschlagen')}},300)}
/* Fachliche Vorlagen (kein KI-Modell). Rechtsgrundlagen sind VORSCHLÄGE und müssen bestätigt werden. */
const CAT=[
{k:/isolier|izolasyon|insulation/i,f:'An einer elektrischen Anschlussleitung wurde eine beschädigte Isolierung festgestellt.',m:'Das betroffene Betriebsmittel außer Betrieb nehmen und gegen weitere Verwendung sichern. Die Prüfung und erforderliche Instandsetzung durch eine Elektrofachkraft veranlassen.',l:'DGUV Vorschrift 3 § 3 (Grundsätze)'},
{k:/fluchtweg|notausgang|rettungsweg|kaçış|kacis|escape|emergency exit/i,f:'Im Bereich eines Flucht- bzw. Rettungsweges wurde ein Mangel festgestellt.',m:'Flucht- und Rettungswege dauerhaft freihalten, Mangel beseitigen und die Kennzeichnung prüfen.',l:'ArbStättV Anhang 2.3; ASR A2.3'},
{k:/feuerlösch|feuerlosch|söndürücü|sondurucu|extinguisher/i,f:'Es wurde ein Mangel an einem Feuerlöscher bzw. dessen Standort festgestellt.',m:'Feuerlöscher gut sichtbar, zugänglich und gekennzeichnet bereitstellen; Prüfzeitraum kontrollieren.',l:'ArbStättV Anhang 2.2; ASR A2.2'},
{k:/leiter|merdiven|ladder/i,f:'An einer Leiter wurde ein Mangel festgestellt.',m:'Leiter bis zur Prüfung durch eine befähigte Person außer Betrieb nehmen und kennzeichnen.',l:'TRBS 2121 Teil 2 (Abschnitt prüfen)'},
{k:/stolper|rutsch|boden|zemin|trip hazard|slip|floor/i,f:'Im Verkehrsbereich wurde eine Stolper- bzw. Rutschgefahr festgestellt.',m:'Gefahrenstelle beseitigen bzw. absichern; Verkehrswege dauerhaft frei und eben halten.',l:'ArbStättV Anhang 1.5; ASR A1.5/1,2'},
{k:/gefahrstoff|chemik|kimyasal|chemical|lösemittel|losemittel/i,f:'Im Umgang mit bzw. bei der Lagerung von Gefahrstoffen wurde ein Mangel festgestellt.',m:'Gefahrstoffe gemäß Gefährdungsbeurteilung, Kennzeichnung und Lagerbedingungen handhaben; Mangel beseitigen.',l:'GefStoffV § 8; TRGS 510 (bei Lagerung)'},
{k:/psa|schutzbrille|helm|baret|gözlük|goggles|gehörschutz|hearing protection/i,f:'Persönliche Schutzausrüstung wurde nicht bzw. nicht bestimmungsgemäß benutzt.',m:'Erforderliche PSA bereitstellen, unterweisen und die Benutzung überwachen.',l:'ArbSchG § 15; PSA-Benutzungsverordnung'},
{k:/erste hilfe|verbandkasten|ilk yardım|ilk yardim|first aid/i,f:'Es wurde ein Mangel bei den Einrichtungen der Ersten Hilfe festgestellt.',m:'Erste-Hilfe-Material vollständig, zugänglich und gekennzeichnet bereithalten.',l:'ArbStättV Anhang 4.3; ASR A4.3'},
{k:/schutzeinrichtung|maschine|makine|koruyucu|guard|machine/i,f:'An einer Maschine bzw. einem Arbeitsmittel wurde eine fehlende oder unwirksame Schutzeinrichtung festgestellt.',m:'Arbeitsmittel bis zur Wiederherstellung der Schutzeinrichtung außer Betrieb nehmen.',l:'BetrSichV § 8'}];
function entwurf(){const f=S.f,t=f.raw||'';const e=CAT.find(c=>c.k.test(t));
 if(!e){f.src='manuell';toast('Keine passende Vorlage gefunden – bitte Feststellung, Maßnahme und Rechtsgrundlage manuell eintragen.');return}
 f.f=e.f;f.m=e.m;f.l=e.l;f.lok=false;f.src='Textvorlage (kein KI-Modell)';
 toast('Entwurf aus Textvorlage – bitte mit Ihrer Beobachtung abgleichen und Rechtsgrundlage prüfen.')}
/* Hilfsfunktionen Maßnahmen */
const over=f=>f.st!=='erledigt'&&f.ft==='date'&&f.fd&&f.fd<today();
const fr=f=>f.ft==='eilt'?'Eilt':f.ft==='kont'?'Kontinuierlich':(f.fd?dde(f.fd):'–');
const stT=f=>f.st==='erledigt'?'Erledigt':'Offen';
function tags(f){return (f.st==='erledigt'?'<span class="t grn">Erledigt</span>':over(f)?'<span class="t org">Überfällig</span>':'<span class="t red">Offen</span>')+(f.ft==='eilt'?'<span class="t red">EILT</span>':f.ft==='kont'?'<span class="t gry">Kontinuierlich</span>':'')}
const cust=id=>db.customers.find(c=>c.id===id)||{};
const curP=()=>db.protocols.find(p=>p.id===S.pid);
const allF=()=>db.protocols.flatMap(p=>(p.findings||[]).map(f=>({f,p})));
function cnt(cid){const a=allF().filter(x=>x.p.cid===cid).map(x=>x.f);return{o:a.filter(f=>f.st!=='erledigt').length,e:a.filter(f=>f.st==='erledigt').length,ü:a.filter(over).length,d:a.filter(f=>f.st!=='erledigt'&&f.ft==='eilt').length,k:a.filter(f=>f.st!=='erledigt'&&f.ft==='kont').length}}
const K=c=>'<div class="k"><div><b>'+c.o+'</b>offen</div><div><b>'+c.e+'</b>erledigt</div><div><b>'+c.ü+'</b>überfällig</div><div><b>'+c.d+'</b>eilt</div><div><b>'+c.k+'</b>kontinuierlich</div></div>';
/* Bilder verkleinern */
function img(file,max){return new Promise(res=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{const s=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);res({d:c.toDataURL('image/jpeg',.72),w:c.width,h:c.height})};i.onerror=()=>res(null);i.src=u})}
/* Ansichten */
const inp=(o,k,l,t,x)=>'<label>'+l+'</label><input '+(x||'')+' type="'+(t||'text')+'" data-o="'+o+'" data-k="'+k+'" value="'+esc(O[o]()[k])+'">';
const O={c:()=>S.c,f:()=>S.f,P:()=>curP(),m:()=>db.me};
const nav=()=>'<nav>'+[['dash','Dashboard'],['cust','Kunden'],['prot','Begehungsprotokolle'],['mass','Offene Maßnahmen']].map(x=>'<button data-a="go" data-id="'+x[0]+'" class="'+(S.v===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</nav>';
function vDash(){let h='<h1>Dashboard</h1>';if(!db.customers.length)h+='<div class="card">Noch keine Kunden angelegt. Unter „Kunden“ den ersten Kunden erfassen.</div>';
 db.customers.forEach(c=>h+='<div class="card"><b>'+esc(c.name)+'</b> <span class="hint">'+esc(c.ort)+'</span>'+K(cnt(c.id))+'</div>');
 return h+'<div class="card"><b>Datensicherung</b><p class="hint">Alle Daten liegen nur auf diesem Gerät (Safari-Speicher). Es gibt keine automatische Synchronisierung. Bitte regelmäßig sichern.</p><button class="b s" data-a="bk">Sicherung exportieren</button><label class="b s" style="display:inline-block">Sicherung laden<input type="file" accept=".json" data-a="rs" hidden></label>'+'<p>'+inpMe()+'</p></div>'}
const inpMe=()=>'<div class="row"><div>'+inp('m','name','Mein Name (Protokollführer / Sifa)')+'</div><div>'+inp('m','contact','Telefon / E-Mail')+'</div></div>';
function vCust(){if(S.c)return vCustForm();if(S.cid)return vCustDet();
 return '<h1>Kunden</h1><button class="b" data-a="cnew">+ Neuer Kunde</button>'+db.customers.map(c=>'<div class="card" data-a="copen" data-id="'+c.id+'"><b>'+esc(c.name)+'</b><br><span class="hint">'+esc(c.ort)+' · '+esc(c.kontakt)+'</span></div>').join('')}
function vCustForm(){const c=S.c;return '<h1>'+(c.neu?'Neuer Kunde':'Kunde bearbeiten')+'</h1><div class="card">'+inp('c','name','Firmenname')+inp('c','ort','Standort')+inp('c','adr','Adresse')+inp('c','kontakt','Ansprechpartner')+inp('c','mail','E-Mail','email')+'<label>Kundenlogo</label>'+(c.logo?'<img class="ph" src="'+c.logo.d+'" style="max-height:80px"><br>':'')+'<input type="file" accept="image/*" data-a="logo"></div><button class="b" data-a="csave">Speichern</button><button class="b s" data-a="ccancel">Abbrechen</button>'+(c.neu?'':'<button class="b d" data-a="cdel">Löschen</button>')}
function vCustDet(){const c=cust(S.cid);return '<h1>'+esc(c.name)+'</h1>'+K(cnt(c.id))+'<p><button class="b" data-a="pnew" data-id="'+c.id+'">+ Neue Begehung</button><button class="b s" data-a="cedit" data-id="'+c.id+'">Kunde bearbeiten</button><button class="b s" data-a="cback">Zurück</button></p>'+plist(db.protocols.filter(p=>p.cid===c.id))}
const plist=a=>a.length?a.map(p=>'<div class="card" data-a="popen" data-id="'+p.id+'"><b>'+esc(p.nr)+'</b> · '+esc(cust(p.cid).name)+' · '+dde(p.dt)+'<br><span class="hint">'+esc(p.ar)+' · '+(p.findings||[]).length+' Feststellungen</span></div>').join(''):'<div class="card">Keine Protokolle.</div>';
function vProt(){if(S.f)return vFind();const p=curP();if(!p)return '<h1>Begehungsprotokolle</h1>'+plist(db.protocols.slice().reverse());
 return '<h1>'+esc(p.nr)+' – '+esc(cust(p.cid).name)+'</h1><div class="card"><div class="row"><div>'+inp('P','ar','Arbeitsbereich')+'</div><div>'+inp('P','dt','Begehungsdatum','date')+'</div></div>'+inp('P','tn','Teilnehmer')+'<div class="row"><div>'+inp('P','pf','Protokollführer / Sifa')+'</div><div>'+inp('P','pk','Telefon / E-Mail')+'</div></div><div class="row"><div>'+inp('P','ort','Ort (Abschluss)')+'</div><div>'+inp('P','odt','Datum (Abschluss)','date')+'</div></div></div>'
 +'<button class="b" data-a="fnew">+ Feststellung</button><button class="b s" data-a="pdf">PDF</button><button class="b s" data-a="docx">Word</button><button class="b s" data-a="share">Teilen</button><button class="b s" data-a="pback">Zurück</button><button class="b d" data-a="pdel">Löschen</button>'
 +(p.findings||[]).map((f,i)=>'<div class="card" data-a="fopen" data-id="'+i+'">'+tags(f)+'<b>Nr. '+(i+1)+'</b><br>'+(f.photo?'<img class="ph" src="'+f.photo.d+'"><br>':'')+esc(f.f)+'<br><span class="hint">Verantwortlich: '+esc(f.who)+' · Erledigung bis: '+fr(f)+'</span></div>').join('')}
function vFind(){const f=S.f;
 return '<h1>Feststellung '+(f.nr)+'</h1><div class="card"><label>Foto (Kamera oder Galerie)</label>'+(f.photo?'<img class="ph" src="'+f.photo.d+'"><br>':'')+'<input type="file" accept="image/*" data-a="photo">'
 +'<label>Kurzbeobachtung (Deutsch, Türkisch oder Englisch)</label><textarea data-o="f" data-k="raw">'+esc(f.raw)+'</textarea><div class="row"><div><select id="lang"><option value="de-DE">Sprache: Deutsch</option><option value="tr-TR">Türkçe</option><option value="en-US">English</option></select></div><div><button class="b s" data-a="mic">🎤 Sprechen</button><button class="b" data-a="draft">Entwurf erstellen</button></div></div>'
 +(f.src?'<p class="hint">Quelle des Entwurfs: '+esc(f.src)+'</p>':'')+'</div><div class="card"><label>Feststellung</label><textarea data-o="f" data-k="f">'+esc(f.f)+'</textarea><label>Maßnahme</label><textarea data-o="f" data-k="m">'+esc(f.m)+'</textarea><label>Rechtsgrundlage</label><input data-o="f" data-k="l" value="'+esc(f.l)+'" placeholder="Nicht überprüft – manuell ergänzen"><label><input type="checkbox" style="width:auto" data-o="f" data-k="lok" '+(f.lok?'checked':'')+'> Rechtsgrundlage von mir geprüft und bestätigt</label><p class="hint">Vorschläge sind nicht verbindlich. Bitte Paragraph/Abschnitt in der aktuellen Fassung (gesetze-im-internet.de, dguv.de, baua.de) prüfen.</p></div>'
 +'<div class="card">'+inp('f','who','Verantwortlich')+'<label>Erledigung bis</label><select data-o="f" data-k="ft" data-r="1"><option value="date"'+(f.ft==='date'?' selected':'')+'>Datum</option><option value="eilt"'+(f.ft==='eilt'?' selected':'')+'>Eilt</option><option value="kont"'+(f.ft==='kont'?' selected':'')+'>Kontinuierlich</option></select>'+(f.ft==='date'?inp('f','fd','Datum','date'):'')
 +'<label>Status</label><select data-o="f" data-k="st" data-r="1"><option value="offen"'+(f.st==='offen'?' selected':'')+'>Offen</option><option value="erledigt"'+(f.st==='erledigt'?' selected':'')+'>Erledigt</option></select>'
 +(f.st==='erledigt'?inp('f','sd','Erledigungsdatum (optional)','date')+inp('f','sn','Bemerkung zum Abschluss (optional)')+'<label>Abschlussfoto (optional)</label>'+(f.cphoto?'<img class="ph" src="'+f.cphoto.d+'"><br>':'')+'<input type="file" accept="image/*" data-a="cphoto">':'')
 +inp('f','note','Bemerkung / Aktion')+'</div><button class="b" data-a="fsave">Speichern</button><button class="b s" data-a="fsave2">Speichern & nächste</button><button class="b s" data-a="fcancel">Abbrechen</button>'+(f.isNew?'':'<button class="b d" data-a="fdel">Löschen</button>')}
function vMass(){const a=allF().filter(x=>x.f.st!=='erledigt'&&(S.flt==='all'||(S.flt==='over'&&over(x.f))||(S.flt==='eilt'&&x.f.ft==='eilt')||(S.flt==='kont'&&x.f.ft==='kont')));
 return '<h1>Offene Maßnahmen</h1><select data-a="flt">'+[['all','Alle offenen'],['over','Überfällig'],['eilt','Eilt'],['kont','Kontinuierlich']].map(x=>'<option value="'+x[0]+'"'+(S.flt===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select><br><br>'+(a.length?a.map(x=>'<div class="card">'+tags(x.f)+'<b>'+esc(cust(x.p.cid).name)+'</b> · '+esc(x.p.nr)+' · Nr. '+((x.p.findings.indexOf(x.f))+1)+'<br>'+esc(x.f.m)+'<br><span class="hint">Verantwortlich: '+esc(x.f.who)+' · Erledigung bis: '+fr(x.f)+'</span><br><button class="b s" data-a="gof" data-id="'+x.p.id+'" data-i="'+x.p.findings.indexOf(x.f)+'">Zum Protokoll</button></div>').join(''):'<div class="card">Keine Maßnahmen in dieser Auswahl.</div>')}
function r(){$('#app').innerHTML=nav()+'<main>'+({dash:vDash,cust:vCust,prot:vProt,mass:vMass}[S.v])()+'</main>'}
/* Export */
const repHead=p=>{const c=cust(p.cid);return[['Kunde',c.name],['Standort',c.ort],['Protokollnummer',p.nr],['Begehungsdatum',dde(p.dt)],['Arbeitsbereich',p.ar],['Teilnehmer',p.tn],['Protokollführer',(p.pf||'')+(p.pk?' · '+p.pk:'')]]};
const lawT=f=>f.l?f.l+(f.lok?'':' (Zuordnung zur fachlichen Prüfung)'):'Keine überprüfte Rechtsgrundlage – manuell zu ergänzen';
function repHTML(p){const c=cust(p.cid);
 return '<!doctype html><html lang="de"><meta charset="utf-8"><title>'+esc(p.nr)+'</title><style>body{font:12pt Arial;color:#222}table{width:100%;border-collapse:collapse;margin-bottom:6px;table-layout:fixed}td,th{border:1px solid #999;padding:6px;vertical-align:top;word-wrap:break-word;text-align:left}th{background:#e7efe9;font-size:10pt}.f{break-inside:avoid;page-break-inside:avoid;margin-bottom:18px}img{max-width:100%;max-height:7cm}h1{color:#1f4d3a}@page{margin:15mm}footer{position:fixed;bottom:0;font-size:9pt;color:#666}</style>'
 +(c.logo?'<img src="'+c.logo.d+'" style="max-height:2cm">':'')+'<h1>Begehungsprotokoll</h1><table>'+repHead(p).map(x=>'<tr><th style="width:30%">'+x[0]+'</th><td>'+esc(x[1])+'</td></tr>').join('')+'</table>'
 +(p.findings||[]).map((f,i)=>'<div class="f"><table><tr><th style="width:55%">Feststellung Nr. '+(i+1)+'</th><th>Foto / Bildnachweis</th></tr><tr><td>'+esc(f.f).replace(/\n/g,'<br>')+'</td><td>'+(f.photo?'<img src="'+f.photo.d+'">':'–')+'</td></tr></table><table><tr><th style="width:55%">Maßnahme</th><th>Rechtsgrundlage</th></tr><tr><td>'+esc(f.m).replace(/\n/g,'<br>')+'</td><td>'+esc(lawT(f))+'</td></tr></table><table><tr><th>Verantwortlich</th><th>Erledigung bis</th><th>Status</th></tr><tr><td>'+esc(f.who)+'</td><td>'+fr(f)+'</td><td>'+stT(f)+(f.sd?' ('+dde(f.sd)+')':'')+'</td></tr></table>'+(f.note||f.sn?'<table><tr><th>Bemerkung / Aktion</th></tr><tr><td>'+esc((f.note||'')+(f.sn?' '+f.sn:''))+'</td></tr></table>':'')+'</div>').join('')
 +'<p style="margin-top:40px">Ort: '+esc(p.ort)+' &nbsp; Datum: '+dde(p.odt)+'</p><p style="margin-top:40px">______________________________<br>Unterschrift Sifa ('+esc(p.pf)+')</p><footer>'+esc(p.nr)+' – sa Arbeitssicherheit</footer></html>'}
function pdf(){const p=curP(),w=open('','_blank');if(!w)return toast('Pop-up blockiert – bitte erlauben.');w.document.write(repHTML(p));w.document.close();setTimeout(()=>w.print(),600);toast('Im Druckdialog „Als PDF sichern“ bzw. Teilen-Symbol verwenden.')}
function crc(b){let c,n,t=crc.t;if(!t){t=crc.t=[];for(n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}c=-1;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0}
function zip(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;
 for(const f of files){const nm=enc.encode(f.n),c=crc(f.d),h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,c,true);h.setUint32(18,f.d.length,true);h.setUint32(22,f.d.length,true);h.setUint16(26,nm.length,true);
  parts.push(new Uint8Array(h.buffer),nm,f.d);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint32(16,c,true);e.setUint32(20,f.d.length,true);e.setUint32(24,f.d.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
  cd.push(new Uint8Array(e.buffer),nm);off+=30+nm.length+f.d.length}
 let cs=0;cd.forEach(x=>cs+=x.length);const z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,cs,true);z.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(z.buffer)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
function docxBlob(p){const media=[];let id=0;
 const X=s=>esc(s).replace(/\n/g,'</w:t><w:br/><w:t xml:space="preserve">');
 const P=(t,b)=>'<w:p><w:r><w:rPr>'+(b?'<w:b/>':'')+'</w:rPr><w:t xml:space="preserve">'+X(t)+'</w:t></w:r></w:p>';
 const IMG=(ph,maxW)=>{if(!ph)return P('–');id++;const rid='rId'+(id+10);const b=Uint8Array.from(atob(ph.d.split(',')[1]),c=>c.charCodeAt(0));media.push({n:'word/media/i'+id+'.jpg',d:b,rid});
  const cx=Math.round(Math.min(maxW,ph.w*9525*0.75)),cy=Math.round(cx*ph.h/ph.w);
  return '<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+id+'" name="Bild'+id+'"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="'+id+'" name="b.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'};
 const TC=(x,w)=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/></w:tcPr>'+x+'</w:tc>';
 const TB=rows=>'<w:tbl><w:tblPr><w:tblW w:w="9900" w:type="dxa"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="4" w:color="999999"/>').join('')+'</w:tblBorders></w:tblPr>'+rows.map(r=>'<w:tr><w:trPr><w:cantSplit/></w:trPr>'+r+'</w:tr>').join('')+'</w:tbl>'+P('');
 const c=cust(p.cid);let b=(c.logo?IMG(c.logo,1800000):'')+P('Begehungsprotokoll',true)+TB(repHead(p).map(x=>TC(P(x[0],true),3000)+TC(P(x[1]),6900)));
 (p.findings||[]).forEach((f,i)=>{b+=TB([TC(P('Feststellung Nr. '+(i+1),true),5400)+TC(P('Foto / Bildnachweis',true),4500),TC(P(f.f),5400)+TC(IMG(f.photo,2300000),4500)])
  +TB([TC(P('Maßnahme',true),5400)+TC(P('Rechtsgrundlage',true),4500),TC(P(f.m),5400)+TC(P(lawT(f)),4500)])
  +TB([TC(P('Verantwortlich',true),3300)+TC(P('Erledigung bis',true),3300)+TC(P('Status',true),3300),TC(P(f.who),3300)+TC(P(fr(f)),3300)+TC(P(stT(f)+(f.sd?' ('+dde(f.sd)+')':'')),3300)])
  +(f.note||f.sn?TB([TC(P('Bemerkung / Aktion',true),9900),TC(P((f.note||'')+(f.sn?' '+f.sn:'')),9900)]):'')});
 b+=P('Ort: '+(p.ort||'')+'    Datum: '+dde(p.odt))+P('')+P('______________________________')+P('Unterschrift Sifa ('+(p.pf||'')+')');
 const enc=new TextEncoder(),T=s=>enc.encode(s),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const rel='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+media.map(m=>'<Relationship Id="'+m.rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/'+m.n.split('/').pop()+'"/>').join('')+'</Relationships>';
 return zip([{n:'[Content_Types].xml',d:T(H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')},
 {n:'_rels/.rels',d:T(H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},
 {n:'word/_rels/document.xml.rels',d:T(H+rel)},
 {n:'word/document.xml',d:T(H+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>'+b+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>')},
 ...media])}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}
/* Aktionen */
const H={
 go:id=>{S={v:id,flt:S.flt};r()},
 cnew:()=>{S.c={neu:1,id:uid(),name:'',ort:'',adr:'',kontakt:'',mail:''};r()},
 copen:id=>{S.cid=id;r()},cback:()=>{S.cid=null;r()},
 cedit:id=>{S.c=JSON.parse(JSON.stringify(cust(id)));r()},ccancel:()=>{S.c=null;r()},
 csave:()=>{const c=S.c;if(!c.name.trim())return toast('Bitte Firmennamen eingeben.');const n=c.neu;delete c.neu;const i=db.customers.findIndex(x=>x.id===c.id);i<0?db.customers.push(c):db.customers[i]=c;S.c=null;if(!n)S.cid=c.id;save();r()},
 cdel:()=>{const c=S.c,n=db.protocols.filter(p=>p.cid===c.id).length;if(!confirm(n?'ACHTUNG: '+n+' Begehungsprotokoll(e) dieses Kunden werden unwiderruflich mit gelöscht. Wirklich löschen?':'Kunden wirklich löschen?'))return;db.customers=db.customers.filter(x=>x.id!==c.id);db.protocols=db.protocols.filter(p=>p.cid!==c.id);S.c=null;S.cid=null;save();r()},
 pnew:id=>{const n=db.protocols.length+1,p={id:uid(),cid:id,nr:'P-'+new Date().getFullYear()+'-'+String(n).padStart(3,'0'),dt:today(),ar:'',tn:'',pf:db.me.name,pk:db.me.contact,ort:'',odt:today(),findings:[]};db.protocols.push(p);S.v='prot';S.pid=p.id;save();r()},
 popen:id=>{S.v='prot';S.pid=id;r()},pback:()=>{S.pid=null;r()},
 pdel:()=>{if(confirm('Protokoll unwiderruflich löschen?')){db.protocols=db.protocols.filter(p=>p.id!==S.pid);S.pid=null;save();r()}},
 gof:(id,el)=>{S.v='prot';S.pid=id;S.f=Object.assign({},curP().findings[+el.dataset.i],{idx:+el.dataset.i});r()},
 fnew:()=>{const p=curP();S.f={isNew:1,idx:p.findings.length,nr:p.findings.length+1,raw:'',f:'',m:'',l:'',lok:false,who:'',ft:'date',fd:'',st:'offen',note:''};r()},
 fopen:i=>{const f=curP().findings[+i];S.f=Object.assign({},f,{idx:+i,nr:+i+1});r()},
 fsave:()=>{fs();S.f=null;r()},fsave2:()=>{fs();H.fnew()},fcancel:()=>{S.f=null;r()},
 fdel:()=>{if(confirm('Feststellung löschen?')){curP().findings.splice(S.f.idx,1);S.f=null;save();r()}},
 draft:()=>{entwurf();r()},
 mic:()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return toast('Spracheingabe in diesem Browser nicht verfügbar – bitte tippen oder das Diktat der iPad-Tastatur nutzen.');const s=new R();s.lang=$('#lang').value;s.onresult=e=>{S.f.raw=((S.f.raw||'')+' '+e.results[0][0].transcript).trim();r()};s.onerror=()=>toast('Spracheingabe fehlgeschlagen.');s.start()},
 pdf,docx:()=>{const p=curP();dl(docxBlob(p),p.nr+'.docx')},
 share:async()=>{const p=curP();try{const f=new File([docxBlob(p)],p.nr+'.docx',{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:p.nr});else toast('Teilen wird hier nicht unterstützt – bitte „Word“ laden.')}catch(e){}},
 bk:()=>dl(new Blob([JSON.stringify(db)],{type:'application/json'}),'sa-sicherung-'+today()+'.json')
};
function fs(){const p=curP(),f=Object.assign({},S.f);const i=f.idx;delete f.idx;delete f.isNew;delete f.nr;i>=p.findings.length?p.findings.push(f):p.findings[i]=f;save()}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||/^(INPUT|SELECT)$/.test(el.tagName))return;const h=H[el.dataset.a];if(h)h(el.dataset.id,el)});
document.addEventListener('change',async e=>{const el=e.target,a=el.dataset.a;
 if(a==='photo'||a==='cphoto'||a==='logo'){const im=await img(el.files[0],a==='logo'?300:1100);if(!im)return toast('Bild konnte nicht gelesen werden.');(a==='logo'?S.c:S.f)[a==='photo'?'photo':a==='cphoto'?'cphoto':'logo']=im;r();return}
 if(a==='flt'){S.flt=el.value;r();return}
 if(a==='rs'){try{const d=JSON.parse(await el.files[0].text());if(!d.customers||!d.protocols)throw 0;if(!confirm('Alle aktuellen Daten durch die Sicherung ersetzen?'))return;db=d;save();r()}catch(x){toast('Ungültige Sicherungsdatei.')}return}
 if(el.dataset.o){const o=O[el.dataset.o]();if(!o)return;o[el.dataset.k]=el.type==='checkbox'?el.checked:el.value;save();if(el.dataset.r)r()}});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.o&&el.type!=='checkbox'&&!el.dataset.r){const o=O[el.dataset.o]();if(o){o[el.dataset.k]=el.value;save()}}});
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
load().then(r);
</script></body></html>`;

const MANIFEST = JSON.stringify({
  name: 'sa Arbeitssicherheit', short_name: 'sa Sicherheit', start_url: '/', display: 'standalone',
  background_color: '#ffffff', theme_color: '#1f4d3a', lang: 'de',
  icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }]
});
const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="#1f4d3a"/><text x="50" y="64" font-size="42" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="700">sa</text></svg>';
const SW = "const C='sa-v1';self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.add('/')));self.skipWaiting()});self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('/'))))})";

const routes = {
  '/manifest.webmanifest': ['application/manifest+json', MANIFEST],
  '/icon.svg': ['image/svg+xml', ICON],
  '/sw.js': ['text/javascript', SW]
};
http.createServer((req, res) => {
  const p = (req.url || '/').split('?')[0];
  const [type, body] = routes[p] || ['text/html; charset=utf-8', HTML];
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  res.end(body);
}).listen(process.env.PORT || 3000, () => console.log('sa Arbeitssicherheit läuft'));
