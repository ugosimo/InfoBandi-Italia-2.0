/* Guida vocale di InfoBandi Italia 2.0.
   Per cambiare quello che dice la voce basta modificare i testi in TAPPE:
   "dove" è l'elemento della pagina da evidenziare, "frasi" sono lette una alla volta. */
(function(){
  if(window.top!==window.self)return;

  var TAPPE=[
    {titolo:'Benvenuto',dove:'.brand',frasi:[
      'Ciao! Che bello averti qui, su InfoBandi Italia.',
      'È una guida gratuita per lavoratori e famiglie, fatta da chi lavora come te.',
      'Dammi un paio di minuti, e ti faccio fare un giro.',
      'Se vado troppo veloce, nessun problema: puoi fermarmi, tornare indietro o andare avanti con i pulsanti in basso.']},
    {titolo:'Il menu',dove:'.tiles',frasi:[
      'Partiamo dal menu.',
      'Ogni riquadro ti porta a una sezione: basta toccarlo.',
      'E se ti perdi, niente paura: con la freccia rotonda in basso a destra torni sempre qui in alto.']},
    {titolo:'Bonus e bandi',dove:'#bandi',frasi:[
      'Qui trovi il nostro canale Telegram, con i bonus e i bandi aperti nei comuni.',
      'Per ogni bando ci sono la scadenza e la fonte, così vai sul sicuro.',
      'Ti va di unirti a noi? Tocca il pulsante arancione. Ti serve solo Telegram.']},
    {titolo:'Calcolatore: inserisci il premio',dove:'#calcolatore .calc > .panel',frasi:[
      'Hai un premio di produzione? Allora questo calcolatore fa per te.',
      'Ti aiuta a capire se ti conviene riceverlo in busta paga oppure in welfare.',
      'Scrivi nella casella l’importo lordo del tuo premio. Puoi scrivere il premio intero, o solo la parte che ti arriva.',
      'Per il conto completo, però, scrivi il premio intero.',
      'Subito sotto, scegli la tua situazione: senza figli a carico, con figli a carico, oppure meno di 31 anni e senza figli.',
      'Serve per controllare il limite dei fringe benefit.']},
    {titolo:'Calcolatore: leggi il risultato',dove:'#verdict',frasi:[
      'Il risultato compare qui, e si aggiorna mentre scrivi.',
      'Vedi subito quale scelta ti lascia di più, e di quanto.',
      'Appena scrivi l’importo, qui sotto trovi anche il confronto e tutti i conti, passo per passo.',
      'E se i numeri non sono il tuo forte, tocca Spiegazione premio lordo: te li leggo e te li spiego io.']},
    {titolo:'Calcolatore: i parametri',dove:'#calcolatore details',frasi:[
      'Ogni azienda ha le sue regole.',
      'Se la tua è diversa, tocca Modifica i parametri: puoi cambiare la soglia, la percentuale extra del welfare e le aliquote.',
      'I valori giusti li trovi nel tuo accordo aziendale. E ricorda che il calcolo è indicativo.']},
    {titolo:'Busta paga 2027',dove:'#bustapaga',frasi:[
      'E adesso una buona notizia: nel 2027 su alcune voci della busta paga puoi pagare meno tasse.',
      'La prima riguarda gli aumenti del contratto: l’imposta è al 5%, se il tuo reddito da lavoro del 2026 non supera i 33.000,00 €.',
      'La seconda riguarda notti, festivi e turni: l’imposta è al 15%, fino a 1.500,00 € l’anno, se il reddito dell’anno prima non supera i 40.000,00 €.',
      'Di solito ci pensa l’azienda. Ma un’occhiata alla busta paga, da collega, te la consiglio sempre.']},
    {titolo:'Fondo Cometa',dove:'#cometa',frasi:[
      'Un pensiero anche al futuro: qui si parla di Cometa, il fondo pensione complementare dei metalmeccanici.',
      'Tocca il pulsante, e un video ti spiega come funziona.']},
    {titolo:'Comparatore fondi',dove:'#comparatore',frasi:[
      'Vuoi vederci più chiaro? Da qui puoi confrontare costi e rendimenti dei fondi pensione.',
      'Per correttezza, ti dico anche questo: il comparatore è di un’azienda privata. È gratuito, ma l’azienda può ricevere una commissione se apri un fondo dal suo sito.']},
    {titolo:'Contratto metalmeccanico',dove:'#contratto',frasi:[
      'Se vuoi conoscere meglio i tuoi diritti, qui trovi il contratto nazionale metalmeccanico, in PDF.',
      'Il sito collegato non è ufficiale: se hai un dubbio, vale il testo firmato dalle parti.']},
    {titolo:'Sostieni il progetto',dove:'#sostieni .support',frasi:[
      'InfoBandi Italia è gratuito, e senza pubblicità.',
      'Se ti è stato utile e ti va, qui puoi offrire un caffè a chi lo porta avanti. È una donazione libera, e in ogni caso: grazie!']},
    {titolo:'Fine della guida',dove:'.tiles',frasi:[
      'Ed eccoci alla fine! Ora tocca a te: scegli un riquadro e comincia.',
      'Se ti serve ancora una mano, sono sempre qui: tocca e ascolta la guida. A presto!']}
  ];

  var GUIDA=TAPPE; // TAPPE diventa la spiegazione del premio quando si preme il suo pulsante
  var premioB=document.getElementById('premio-spiega'), origine=null;

  // Rende importi e percentuali facili da pronunciare: "1.792,10 EUR" -> "1792 euro e 10 centesimi"
  function perVoce(s){
    return s.replace(/(\d[\d.]*),(\d\d)\s\u20ac/g,function(_,intero,cent){
      var i=intero.replace(/\./g,''), c=+cent;
      return (i==='1'?'un':i)+' euro'+(c?' e '+(c===1?'un centesimo':c+' centesimi'):'');
    }).replace(/(\d+),(\d+)%/g,'$1 virgola $2 per cento').replace(/(\d+)%/g,'$1 per cento');
  }

  var synth=window.speechSynthesis, conVoce=!!(synth&&window.SpeechSynthesisUtterance);
  var avvia=document.getElementById('guida-avvia');
  var tappa=0, frase=0, aperta=false, parla=false, giro=0, attuale=null, timer=0, evidenziato=null;

  var scelta='', scartate=[];

  function crea(tag,classe,testo){
    var e=document.createElement(tag);
    if(classe)e.className=classe;
    if(testo)e.textContent=testo;
    return e;
  }
  function bottone(testo,classe,azione){
    var b=crea('button',classe,testo);b.type='button';b.addEventListener('click',azione);return b;
  }

  var box=crea('section','guida');box.hidden=true;box.setAttribute('aria-label','Guida vocale');
  var testa=crea('div','guida-testa'), titolo=crea('b'), conta=crea('span','guida-conta');
  var chiudiB=bottone('✕','guida-chiudi',chiudi);chiudiB.setAttribute('aria-label','Chiudi la guida');
  testa.appendChild(titolo);testa.appendChild(conta);testa.appendChild(chiudiB);
  var testo=crea('p','guida-testo'), avviso=crea('p','guida-avviso');avviso.hidden=true;
  var comandi=crea('div','guida-comandi');
  var indietro=bottone('Indietro','',function(){vai(tappa-1)});
  var pausa=bottone('Pausa','guida-pausa',function(){
    if(parla){ferma();aggiorna()}else{if(finita()){vai(0)}else{leggi()}}
  });
  var avanti=bottone('Avanti','',function(){tappa===TAPPE.length-1?chiudi():vai(tappa+1)});
  comandi.appendChild(indietro);comandi.appendChild(pausa);comandi.appendChild(avanti);
  var rigaVoce=crea('label','guida-voce','Voce'), menuVoci=crea('select');
  rigaVoce.appendChild(menuVoci);
  menuVoci.addEventListener('change',function(){scelta=menuVoci.value;if(finita())vai(0);else leggi()});
  // Nella tappa sul limite fringe benefit: cambia la situazione senza lasciare la guida
  var figliB=crea('div','guida-situazioni'), sceltePagina=document.querySelectorAll('.seg button');
  var scelteGuida=Array.prototype.map.call(sceltePagina,function(b){
    var g=bottone(b.textContent,'guida-figli',function(){b.click()});figliB.appendChild(g);return g;
  });
  [testa,testo,avviso,figliB,comandi,rigaVoce].forEach(function(e){box.appendChild(e)});
  document.body.appendChild(box);

  function finita(){return tappa===TAPPE.length-1&&frase>=TAPPE[tappa].frasi.length}

  // Voci italiane dalla piu' naturale alla meno naturale
  function punti(v){
    var n=v.name;
    if(/natural|neural/i.test(n))return /isabella/i.test(n)?100:/elsa/i.test(n)?95:90;
    if(/premium|enhanced|siri/i.test(n))return 80;
    if(/google/i.test(n))return 60;
    // iPhone, iPad e Mac: le voci Apple normali vanno prima di quelle robotiche o per gioco
    if(/federica/i.test(n))return 45;
    if(/alice|emma|paola/i.test(n))return 40;
    if(/^(eddy|flo|grandma|grandpa|nonna|nonno|reed|rocko|sandy|shelley)\b/i.test(n))return 2;
    return /cosimo/i.test(n)?5:10;
  }
  function vociItaliane(){
    return synth.getVoices().filter(function(v){return /^it([-_]|$)/i.test(v.lang)&&scartate.indexOf(v.voiceURI)<0})
      .sort(function(a,b){return punti(b)-punti(a)});
  }
  function voceItaliana(){
    var it=vociItaliane();
    return it.filter(function(v){return v.voiceURI===scelta})[0]||it[0]||null;
  }
  function nomeVoce(v){
    return v.name.replace(/^Microsoft /,'').replace(/ - .*$/,'').replace(/ ?Online ?/,' ').replace(/(Multilingual)?\s*\(Natural\)/,' (naturale)').replace(/\s+/g,' ').trim();
  }
  function elencaVoci(){
    if(!conVoce)return;
    var it=vociItaliane(), usata=voceItaliana();
    menuVoci.textContent='';
    it.forEach(function(v){var o=crea('option','',nomeVoce(v));o.value=v.voiceURI;o.selected=v===usata;menuVoci.appendChild(o)});
  }
  // Se una voce non parte (per esempio una voce online senza rete) si prova la successiva
  function voceGuasta(v){
    if(v&&scartate.indexOf(v.voiceURI)<0){
      scartate.push(v.voiceURI);elencaVoci();
      if(vociItaliane().length){leggi();return}
    }
    soloTesto();
  }
  function soloTesto(){
    ferma();conVoce=false;
    avviso.textContent='Su questo dispositivo non c’è una voce italiana disponibile: puoi seguire la guida leggendo, con Avanti e Indietro.';
    avviso.hidden=false;frase=0;aggiorna();
  }

  // Annulla la lettura in corso; "giro" fa ignorare gli eventi in ritardo della frase annullata
  function ferma(){
    giro++;parla=false;clearTimeout(timer);attuale=null;
    if(synth)synth.cancel();
  }

  function leggi(){
    if(!conVoce){aggiorna();return}
    if(frase>=TAPPE[tappa].frasi.length&&tappa<TAPPE.length-1){vai(tappa+1);return} // ripresa durante la pausa
    ferma();parla=true;aggiorna();
    var mio=giro, iniziata=false, voce=voceItaliana();
    if(!voce&&synth.getVoices().length){soloTesto();return}
    attuale=new SpeechSynthesisUtterance(perVoce(TAPPE[tappa].frasi[frase]));
    attuale.lang='it-IT';if(voce)attuale.voice=voce;
    attuale.onstart=function(){if(mio!==giro)return;
      iniziata=true;clearTimeout(timer);
      // se il browser non segnala la fine della frase, si prosegue comunque
      timer=setTimeout(function(){if(mio===giro)prossima()},6000+attuale.text.length*150);
    };
    // alcuni browser integrati nelle app dichiarano finita la frase senza averla letta
    attuale.onend=function(){if(mio===giro)iniziata?prossima():voceGuasta(voce)};
    attuale.onerror=function(){if(mio===giro)voceGuasta(voce)};
    timer=setTimeout(function(){if(mio===giro)voceGuasta(voce)},6000);
    synth.speak(attuale);
  }

  function prossima(){
    frase++;
    if(frase<TAPPE[tappa].frasi.length){leggi();return}
    // "pausa" (in secondi): tempo per controllare i numeri prima della tappa successiva
    if(TAPPE[tappa].pausa){
      ferma();parla=true;aggiorna();
      var mio=giro;
      timer=setTimeout(function(){if(mio===giro)vai(tappa+1)},TAPPE[tappa].pausa*1000);
      return;
    }
    if(tappa<TAPPE.length-1){vai(tappa+1);return}
    ferma();aggiorna();
  }

  function aggiorna(){
    var t=TAPPE[tappa];
    titolo.textContent=t.titolo;
    conta.textContent=(tappa+1)+' di '+TAPPE.length;
    testo.textContent=conVoce?t.frasi[Math.min(frase,t.frasi.length-1)]:t.frasi.join(' ');
    if(conVoce&&t.pausa&&frase>=t.frasi.length)testo.textContent='Prenditi un attimo per controllare i numeri. Tra poco andiamo avanti.';
    indietro.disabled=tappa===0;
    figliB.hidden=t.situazione===undefined;
    scelteGuida.forEach(function(g,i){g.hidden=+sceltePagina[i].dataset.fig===t.situazione});
    pausa.hidden=!conVoce;
    rigaVoce.hidden=!conVoce||menuVoci.options.length<2;
    pausa.textContent=parla?'Pausa':finita()?'Riascolta':'Riprendi';
    avanti.textContent=tappa===TAPPE.length-1?'Fine':'Avanti';
  }

  function evidenzia(e){
    if(evidenziato)evidenziato.classList.remove('guida-qui');
    evidenziato=e;
    if(e)e.classList.add('guida-qui');
  }

  function vai(n){
    tappa=Math.max(0,Math.min(TAPPE.length-1,n));frase=0;
    var e=document.querySelector(TAPPE[tappa].dove);
    if(e&&/^TABLE$/.test(e.tagName))e=e.closest('.panel');
    evidenzia(e);
    if(e)e.scrollIntoView({block:'start'});
    leggi();
  }

  function apri(tappe,pulsante){
    ferma();TAPPE=tappe;origine=pulsante;elencaVoci();
    aperta=true;box.hidden=false;document.body.classList.add('guida-aperta');
    vai(0);(conVoce?pausa:avanti).focus({preventScroll:true});
  }
  function chiudi(senzaFuoco){
    aperta=false;ferma();evidenzia(null);
    box.hidden=true;document.body.classList.remove('guida-aperta');
    if(origine&&senzaFuoco!==true)origine.focus({preventScroll:true});
  }

  if(conVoce){
    synth.getVoices(); // alcuni browser caricano le voci solo dopo la prima richiesta
    synth.onvoiceschanged=function(){elencaVoci();if(aperta)aggiorna()};
  }
  else{avviso.textContent='Questo browser non può leggere ad alta voce: puoi seguire la guida leggendo.';avviso.hidden=false}
  avvia.addEventListener('click',function(){apri(GUIDA,avvia)});
  premioB.addEventListener('click',function(){apri(window.infobandiSpiegaPremio(),premioB)});
  // Se i numeri cambiano durante la spiegazione, quella in corso non vale piu'
  // I figli a carico cambiano solo l'ultima tappa: se e' in corso riparte e dice la differenza
  function figliCambiati(){
    if(!aperta||TAPPE===GUIDA)return;
    var ultima=TAPPE.length-1, prima=TAPPE[ultima].situazione, ora=window.infobandiCalcolo().fig;
    if(prima===undefined||prima===ora)return;
    TAPPE=window.infobandiSpiegaPremio(tappa===ultima?prima:undefined);
    if(tappa===ultima)vai(ultima);
  }
  function numeriCambiati(){if(aperta&&TAPPE!==GUIDA)chiudi(true)}
  document.getElementById('calcolatore').addEventListener('input',numeriCambiati);
  document.querySelectorAll('.seg button').forEach(function(b){b.addEventListener('click',figliCambiati)});
  document.addEventListener('keydown',function(e){if(aperta&&e.key==='Escape')chiudi()});
  // Se si cambia scheda o si apre un link, la voce si mette in pausa
  document.addEventListener('visibilitychange',function(){if(document.hidden&&parla){ferma();aggiorna()}});
  window.addEventListener('pagehide',ferma);
})();
