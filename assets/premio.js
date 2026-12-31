/* "Spiegazione premio lordo": prepara le frasi con i numeri che si vedono nel calcolatore.
   I conti li fa app.js (window.infobandiCalcolo); la lettura la fa guida.js. */
window.infobandiSpiegaPremio=function(figliCambiati){ // true: dice solo cosa cambia rispetto alla scelta di prima
  var c=window.infobandiCalcolo();
  var eur=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
  function e(n){return eur.format(n)}
  function p(n){return (n*100).toLocaleString('it-IT',{maximumFractionDigits:2})+'%'}
  var PANNELLO='#calcolatore .calc > .panel';

  if(c.L<=0)return [{titolo:'Inserisci il premio',dove:PANNELLO,frasi:[
    'Ci siamo quasi! Prima scrivi nella casella l’importo lordo del tuo premio.',
    'Poi tocca di nuovo Spiegazione premio lordo, e guardiamo insieme tutti i numeri.']}];

  var tappe=[];

  tappe.push({titolo:'Il tuo premio lordo',dove:PANNELLO,frasi:[
    'Bene, vediamo insieme il tuo premio: '+e(c.L)+' lordi.',
    'Lordo vuol dire prima di togliere contributi e tasse. Niente paura, te lo spiego passo passo.',
    'Puoi riceverlo in due modi: in busta paga, cioè cash, oppure in welfare. Diamo un’occhiata a tutti e due.']});

  var cash=[
    'Partiamo dal cash. Il tuo premio è di '+e(c.L)+'.',
    'Prima si tolgono i contributi INPS, '+p(c.inpsPct)+': sono '+e(c.inps)+'. Ma non sono soldi persi: vanno nella tua pensione.',
    'Ti resta l’imponibile, cioè la cifra su cui si calcola l’imposta: '+e(c.imponibile)+'.',
    'Poi si toglie l’imposta sostitutiva, '+p(c.impPct)+': sono '+e(c.imposta)+'.'];
  if(c.L>5000)cash.push('Occhio però: l’imposta agevolata vale per premi fino a 5.000,00 € l’anno. Il tuo è più alto, quindi il netto reale può essere più basso.');
  cash.push('Ed ecco quello che ti arriva in busta paga: '+e(c.cash)+' netti.');
  tappe.push({titolo:'Se scegli il cash',dove:'#t-cash',pausa:3,frasi:cash});

  var wel=['Passiamo al welfare. Qui non paghi né tasse né contributi. Tieni presente, però, che quella somma non viene versata per la tua pensione.'];
  if(c.bonus>0)wel.push(
    'La parte del tuo premio oltre la soglia di '+e(c.soglia)+' è di '+e(c.ecc)+'.',
    'E qui c’è una bella notizia: su questa parte hai un extra aziendale, '+p(c.bonusPct)+'. Sono '+e(c.bonus)+' in più per te.');
  else if(c.ecc>0)wel.push('Con i parametri che hai inserito, non c’è nessun extra aziendale.');
  else wel.push(
    'L’importo che hai scritto non supera la soglia di '+e(c.soglia)+', quindi qui non c’è nessun extra aziendale.',
    'Se è solo una parte del premio, prova a scrivere il premio intero: la soglia si conta sul totale.');
  wel.push('In totale hai '+e(c.wel)+' di welfare.');
  tappe.push({titolo:'Se scegli il welfare',dove:'#t-wel',pausa:3,frasi:wel});

  var conf=['Allora, mettiamoli a confronto: '+e(c.cash)+' netti in busta paga, oppure '+e(c.wel)+' di welfare.'];
  if(c.diff>0.005)conf.push('Con il welfare ricevi '+e(c.diff)+' in più.');
  else if(c.diff<-0.005)conf.push('Con il cash ricevi '+e(-c.diff)+' in più.');
  else conf.push('Le due scelte si equivalgono: decidi tu quella che ti è più comoda.');
  conf.push('Ricorda solo una cosa: il welfare non è denaro in busta paga. Si usa per i beni e i servizi previsti dalla tua azienda.');
  tappe.push({titolo:'Il confronto',dove:'#verdict',frasi:conf});

  var figli=c.figli?'con figli a carico':'senza figli a carico', fringe;
  var oltre=Math.max(0,c.wel-c.limite), oltrePrima=Math.max(0,c.wel-c.altroLimite);
  if(figliCambiati){
    fringe=['Perfetto, rifacciamo il conto '+figli+': il limite '+(c.figli?'sale':'scende')+' da '+e(c.altroLimite)+' a '+e(c.limite)+'.'];
    if(!oltre&&!oltrePrima)fringe.push('Per te non cambia nulla: il tuo welfare rientra nel limite in tutti e due i casi.');
    else if(!oltre)fringe.push('Ottimo! Prima superavi il limite di '+e(oltrePrima)+'. Adesso il tuo welfare ci rientra tutto.');
    else if(!oltrePrima)fringe.push('Prima rientravi nel limite. Adesso lo superi di '+e(oltre)+'.');
    else fringe.push('Adesso superi il limite di '+e(oltre)+'. Prima lo superavi di '+e(oltrePrima)+': sono '+e(Math.abs(oltrePrima-oltre))+(c.figli?' in meno.':' in più.'));
  }else{
    fringe=['Ci siamo quasi! Ultimo controllo: i fringe benefit. Hai indicato '+figli+', quindi il tuo limite è di '+e(c.limite)+'.'];
    fringe.push(oltre?'Il tuo welfare supera questo limite di '+e(oltre)+'.':'Tutto a posto: il tuo welfare rientra nel limite.');
  }
  if(oltre)fringe.push(
    'Niente paura: la parte che supera il limite resta comunque nel tuo welfare. Solo che non puoi più spenderla come fringe benefit.',
    'Ti do un’idea: se il piano welfare della tua azienda lo prevede, puoi usarla per '+(c.figli?'l’abbonamento ai mezzi pubblici, tuo e dei tuoi figli.':'il tuo abbonamento ai mezzi pubblici.'),
    c.figli?'Oppure per le spese scolastiche dei figli, o per i buoni della mensa interna.':'Oppure per i buoni della mensa interna.',
    'E fai un giro sulla piattaforma welfare della tua azienda: magari trovi qualcosa che fa proprio al caso tuo.');
  if(!figliCambiati)fringe.push(c.figli?
    'E se invece non hai figli a carico? Tocca il pulsante arancione, Senza figli a carico, e ti dico subito cosa cambia.':
    'E se invece hai figli a carico? Tocca il pulsante arancione, Con figli a carico, e ti dico subito cosa cambia.');
  fringe.push(
    'Un ultimo consiglio da collega: questo calcolo è indicativo, quindi verifica sempre le condizioni del tuo accordo aziendale.',
    'Vuoi provare un altro importo? Scrivilo, tocca di nuovo Spiegazione premio lordo, e lo guardiamo insieme.');
  // "figli" fa comparire nella guida il pulsante per cambiare la scelta
  tappe.push({titolo:'Limite fringe benefit',dove:'#fringe',figli:c.figli,frasi:fringe});

  return tappe;
};
