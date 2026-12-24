// Een feest kopen op feesten.html en en/feesten.html.
// De functie feest-koop controleert alles en bepaalt het bedrag; de site toont haar melding.
// Gratis feest: staat het aanbod open met een gratis_tot, dan kiest de bezoeker gratis (datum tot en met die dag,
// geen adres en niet betalen) of betaald. Zonder gratis_tot is de pagina zoals voorheen.
// Pakketten (SQL 123): geeft het aanbod "pakketten", dan kiest de koper Klein, Middelgroot of Groot en stuurt de site
// "pakket" mee. Kopen kan dan voor elke datum vanaf "vanaf", ook in de gratis periode. Zonder "pakketten" (oudere
// database) stuurt de site geen pakket en is het zoals voorheen.
(function(){
  var form=document.getElementById('koopForm');
  if(!form)return;
  // Herkomst: een gast die na het opladen "Zelf een feest?" kiest, komt binnen met ?via=gast&f=<feest>.
  // Alleen deze twee waarden gaan mee met de bestelling; niets wordt in de browser bewaard.
  var vraagdeel=new URLSearchParams(location.search), herkomst=null;
  if(vraagdeel.get('via')==='gast'){
    herkomst={via:'gast'};
    var f=vraagdeel.get('f')||'';
    if(/^[1-9]\d*$/.test(f)&&Number.isSafeInteger(Number(f)))herkomst.f=Number(f);
    // De andere taal houdt de herkomst vast.
    var taallink=document.querySelector('.lang a');
    if(taallink)taallink.href=taallink.getAttribute('href')+'?via=gast'+(herkomst.f?'&f='+herkomst.f:'');
  }
  // Op de eigen computer (localhost) gaat het naar de testdatabase.
  var lokaal=location.hostname==='localhost';
  var adres='https://'+(lokaal?'whebrmytlidfzvcickdh':'hktczewqpevvgxqcswov')+'.supabase.co/functions/v1/feest-koop';
  // Openbare sleutel (dezelfde als in de app), geen geheim.
  var sleutel=lokaal?'sb_publishable_LPdEmMiecZRwwuV8b0Ai5A_cKDsCzK-':'sb_publishable_YmfLKfk25pED0oqoTbSYPA_LWhZIuZC';
  var engels=document.documentElement.lang==='en';
  var t=engels?{
    feest:'Please enter a name for your party.',
    tijden:'Please enter the date and time of the start and the end.',
    email:'This email address doesn’t look right.',
    email2:'The two email addresses are not the same.',
    koper:'Please fill in your name and address.',
    vinkjes:'Please tick both boxes.',
    voornaam:'Please fill in your first name.',
    vinkje:'Please tick the box about the terms.',
    controle:'One moment, we are first checking that ordering is possible. Please try again in a moment.',
    klaar:'Ready, you can now place your order.',
    klaarzetten:'One moment, we are setting up your party…',
    wachten:'One moment, we are taking you to the payment page…',
    mislukt:'Ordering did not work. Please try again later, or email info@arkamemo.be.',
    verbinding:'Ordering did not work. Please check your connection and try again.',
    duur:'The party lasts {duur}{volgende}. Photos can be added until 24 hours after that.',
    uur:'{u} hours', minuten:' and {m} minutes', volgende:' and ends the next day',
    telang:'A party lasts at most 24 hours. Choose an earlier end.',
    voor:'The end must be after the start.'
  }:{
    feest:'Geef je feest een naam.',
    tijden:'Vul de datum en het uur van het begin en het einde in.',
    email:'Dit e-mailadres lijkt niet te kloppen.',
    email2:'De twee e-mailadressen zijn niet gelijk.',
    koper:'Vul je naam en adres in.',
    vinkjes:'Vink beide vakjes aan.',
    voornaam:'Vul je voornaam in.',
    vinkje:'Vink het vakje van de voorwaarden aan.',
    controle:'Een ogenblik, we controleren eerst of kopen kan. Probeer zo opnieuw.',
    klaar:'Klaar, je kunt nu bestellen.',
    klaarzetten:'Even geduld, we maken je feest klaar…',
    wachten:'Even geduld, we brengen je naar de betaalpagina…',
    mislukt:'Bestellen lukte niet. Probeer het later opnieuw, of mail info@arkamemo.be.',
    verbinding:'Bestellen lukte niet. Controleer je verbinding en probeer opnieuw.',
    duur:'Het feest duurt {duur}{volgende}. Foto\'s toevoegen kan tot 24 uur daarna.',
    uur:'{u} uur', minuten:' en {m} minuten', volgende:' en eindigt de volgende dag',
    telang:'Een feest duurt hoogstens 24 uur. Kies een vroeger einde.',
    voor:'Het einde moet na het begin liggen.'
  };
  // De functie antwoordt in het Nederlands; op de Engelse pagina vertalen we wat we kennen.
  var EN={
    'Dit e-mailadres lijkt niet te kloppen.':t.email,
    'De twee e-mailadressen zijn niet gelijk.':t.email2,
    'Naam van het feest: 1 tot 80 tekens.':'Name of the party: 1 to 80 characters.',
    'Vul je voornaam en familienaam in (minstens 2 letters).':'Please fill in your first and last name (at least 2 letters).',
    'Controleer je adres (straat en nummer, postcode, gemeente, land).':'Please check your address (street and number, postcode, town, country).',
    'Vink beide vakjes aan.':t.vinkjes,
    'Vul de datum en het uur van het begin en het einde in.':t.tijden,
    'Controleer de datums en uren.':'Please check the dates and times.',
    'Het einde moet na het begin liggen.':t.voor,
    'Een feest duurt hoogstens 24 uur.':'A party lasts at most 24 hours.',
    'Dit feest is (bijna) voorbij. Kies een latere datum of een later einde.':'This party is (almost) over. Choose a later date or a later end.',
    'Je kunt hoogstens een jaar vooruit kopen.':'You can buy at most one year ahead.',
    'Feesten kopen kan nu niet. Probeer het later opnieuw.':'Buying a party is not possible right now. Please try again later.',
    'Te veel pogingen. Probeer het over een uur opnieuw.':'Too many attempts. Please try again in an hour.',
    'Te veel pogingen met dit e-mailadres. Probeer het later opnieuw.':'Too many attempts with this email address. Please try again later.',
    'Even druk, probeer zo opnieuw.':'It is busy right now, please try again in a moment.',
    'Je hebt op dat moment al een feest. Kijk in je mail, of mail info@makingmemories.be.':'You already have a party at that time. Check your email, or write to info@arkamemo.be.',
    'Je hebt op dat moment al een feest. Kijk in je mail, of mail info@arkamemo.be.':'You already have a party at that time. Check your email, or write to info@arkamemo.be.',
    'Je hebt al 3 komende feesten. Mail info@makingmemories.be voor meer.':'You already have 3 upcoming parties. Email info@arkamemo.be for more.',
    'Je hebt al 3 komende feesten. Mail info@arkamemo.be voor meer.':'You already have 3 upcoming parties. Email info@arkamemo.be for more.',
    'Voor die maand zijn alle feesten verkocht.':'All parties for that month have been sold.',
    'Voor die maand zijn er geen feesten meer vrij.':'There are no parties left for that month.',
    'Vul je voornaam in (minstens 2 letters).':'Please fill in your first name (at least 2 letters).',
    'Vink het vakje van de voorwaarden aan.':'Please tick the box about the terms.',
    'Met dit e-mailadres is al een gratis feest aangevraagd. Kijk in je mail, of mail info@makingmemories.be.':'A free party has already been requested with this email address. Check your email, or write to info@arkamemo.be.',
    'Met dit e-mailadres is al een gratis feest aangevraagd. Kijk in je mail, of mail info@arkamemo.be.':'A free party has already been requested with this email address. Check your email, or write to info@arkamemo.be.',
    'Feesten kopen is nog niet ingesteld.':'Buying a party has not been set up yet.',
    'Betaling aanmaken is mislukt. Probeer het later opnieuw.':'Creating the payment failed. Please try again later.'
  };
  function vertaal(m){
    if(!engels)return m;
    var vanaf=/^Kopen kan voor feesten vanaf (\d\d-\d\d-\d{4})\.$/.exec(m);
    if(vanaf)return 'You can buy for parties from '+vanaf[1]+'.';
    return EN[m]||m;
  }

  var geladen=Date.now();
  var status=form.querySelector('.form-status');
  var knop=form.querySelector('button[type=submit]');
  var duurRegel=document.getElementById('koopDuur');
  function meld(tekst,soort){status.textContent=tekst;status.className='form-status '+(soort||'');}
  function toon(sleutelNaam,aan){
    Array.prototype.forEach.call(document.querySelectorAll('[data-koop="'+sleutelNaam+'"]'),function(e){e.hidden=!aan;});
  }
  // De pagina start in de normale staat (prijzen, pakketten en knoppen zichtbaar, gratis tot en met 1 januari 2027) zodat niemand
  // op de server hoeft te wachten. Pas een echt antwoord van de server wisselt dat. De html-klassen js, koop-dicht en gratis
  // sturen de eerste weergave (zie de stijl en het kleine script in de head); hier houden we ze gelijk met de staat.
  var STANDAARD_GRATIS_TOT='2027-01-01';
  var WACHT_MS=8000; // Langer wachten dan 8 s op de status: dan melden we dat kopen nu niet lukt. Een snelle verbinding antwoordt
                     // in minder dan 1 s en een trage gsm in 2 tot 4 s; 8 s is ruim genoeg om geen vals alarm te geven en kort
                     // genoeg om niemand eindeloos te laten wachten.
  var verkoop='wacht'; // wacht (nog geen antwoord), open of dicht
  function toonStaat(s){
    var h=document.documentElement;
    h.classList.add('js');
    h.classList.toggle('koop-dicht',s==='dicht');
    toon('dicht',s==='dicht');toon('open',s==='open'||s==='wacht');
    if(s==='dicht')Array.prototype.forEach.call(document.querySelectorAll('[data-gratis]'),function(e){e.hidden=true;});
  }

  // Gratis of betaald. gratisTot is leeg zolang het gratis pad niet openstaat.
  var modus='betaald', gratisTot='', vanaf='', tot='', pakketten=null, eigenKeuze=false;
  var STANDAARD_PAKKETTEN=[{pakket:'klein'},{pakket:'midden'},{pakket:'groot'}]; // alleen om de pakketten te tonen tot het antwoord er is
  function bedrag(p){p=String(p);return engels?p:p.replace('.',',');}
  function gekozen(){var r=form.querySelector('input[name=pakket]:checked');return r?r.value:'klein';}
  // Prijs op de knop en in de voetnoot volgt het gekozen pakket.
  function toonPrijs(){
    if(!pakketten)return;
    var k=gekozen(), p=null;
    for(var i=0;i<pakketten.length;i++)if(pakketten[i].pakket===k)p=pakketten[i];
    if(p&&p.prijs!=null)Array.prototype.forEach.call(document.querySelectorAll('[data-koopprijs]'),function(e){e.textContent=bedrag(p.prijs);});
  }
  Array.prototype.forEach.call(form.querySelectorAll('input[name=pakket]'),function(r){r.addEventListener('change',toonPrijs);});
  // De datum van vandaag in Belgische tijd.
  function vandaag(){
    try{
      var s=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
      if(/^\d{4}-\d\d-\d\d$/.test(s))return s;
    }catch(e){}
    var nu=new Date();return nu.getFullYear()+'-'+('0'+(nu.getMonth()+1)).slice(-2)+'-'+('0'+nu.getDate()).slice(-2);
  }
  function grenzen(){
    var v=vandaag(), min=modus==='gratis'||!vanaf||vanaf<v?v:vanaf, max=modus==='gratis'?gratisTot:tot;
    form.begin_datum.min=form.eind_datum.min=min;
    if(max)form.begin_datum.max=max;else form.begin_datum.removeAttribute('max');
  }
  function zetModus(m){
    modus=m;
    form.querySelector('input[name=soort_feest][value='+m+']').checked=true;
    Array.prototype.forEach.call(document.querySelectorAll('[data-modus]'),function(e){e.hidden=e.getAttribute('data-modus')!==m||(e.hasAttribute('data-pakketten')&&!pakketten);});
    Array.prototype.forEach.call(document.querySelectorAll('[data-pakketten]:not([data-modus])'),function(e){e.hidden=!pakketten;});
    grenzen();
  }
  // Zelf gekozen: een datum die niet bij de keuze past, wordt gewist. Met pakketten past elke datum bij betaald.
  function kies(m){
    if(!gratisTot)return;
    eigenKeuze=true;
    var d=form.begin_datum.value;
    if(d&&(m==='gratis'?d>gratisTot:(!pakketten&&d<=gratisTot))){form.begin_datum.value='';form.eind_datum.value='';form.eind_uur.value='';zelfGekozen=false;duurRegel.textContent='';}
    zetModus(m);
  }
  Array.prototype.forEach.call(form.querySelectorAll('input[name=soort_feest]'),function(r){r.addEventListener('change',function(){kies(r.value);});});
  Array.prototype.forEach.call(document.querySelectorAll('[data-kies]'),function(a){a.addEventListener('click',function(){kies(a.getAttribute('data-kies'));});});
  // Een getypte datum bepaalt de keuze: na gratisTot betaal je. Met pakketten mag betaald ook tot en met gratisTot.
  form.begin_datum.addEventListener('change',function(){
    var d=form.begin_datum.value;
    if(gratisTot&&d>='2000'){
      if(d>gratisTot)zetModus('betaald');
      else if(!pakketten||modus==='gratis')zetModus('gratis');
    }
  });

  // Voorstel voor het einde: begin + 6 uur. Wie het einde zelf kiest, houdt zijn keuze.
  var zelfGekozen=false;
  function moment(d,u){return d&&u?Date.parse(d+'T'+u+':00Z'):NaN;}
  function stelVoor(){
    if(!zelfGekozen){
      var b=moment(form.begin_datum.value,form.begin_uur.value);
      if(!isNaN(b)){
        var e=new Date(b+6*36e5).toISOString();
        form.eind_datum.value=e.slice(0,10);form.eind_uur.value=e.slice(11,16);
      }
    }
    duur();
  }
  // Alleen een hulpregel: of de tijden mogen, beslist de database.
  function duur(){
    var b=moment(form.begin_datum.value,form.begin_uur.value), e=moment(form.eind_datum.value,form.eind_uur.value);
    duurRegel.className='form-note';
    if(isNaN(b)||isNaN(e)){duurRegel.textContent='';return;}
    var min=Math.round((e-b)/6e4);
    if(min<=0){duurRegel.textContent=t.voor;duurRegel.className='form-note let-op';return;}
    if(min>1440){duurRegel.textContent=t.telang;duurRegel.className='form-note let-op';return;}
    var d=t.uur.replace('{u}',Math.floor(min/60))+(min%60?t.minuten.replace('{m}',min%60):'');
    duurRegel.textContent=t.duur.replace('{duur}',d).replace('{volgende}',form.eind_datum.value!==form.begin_datum.value?t.volgende:'');
  }
  ['begin_datum','begin_uur'].forEach(function(n){form[n].addEventListener('change',stelVoor);});
  ['eind_datum','eind_uur'].forEach(function(n){form[n].addEventListener('change',function(){zelfGekozen=true;duur();});});

  var wachtOpStatus=false;
  function fout(veld,tekst){meld(tekst,'err');veld.focus();}
  function eersteLege(namen){
    for(var i=0;i<namen.length;i++){if(!form[namen[i]].value.trim())return form[namen[i]];}
    return null;
  }
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    // Zolang de verkoopstatus niet binnen is, versturen we niets (prijs en gratis of betaald kunnen nog wijzigen). Wat al is ingevuld, blijft staan.
    if(verkoop==='wacht'){wachtOpStatus=true;return meld(t.controle);}
    var leeg;
    if(!form.feestnaam.value.trim())return fout(form.feestnaam,t.feest);
    if((leeg=eersteLege(['begin_datum','begin_uur','eind_datum','eind_uur'])))return fout(leeg,t.tijden);
    var email=form.email.value.trim(), email2=form.email2.value.trim();
    if(!/^[^\s@<>]+@[^\s@<>]+\.[A-Za-z]{2,}$/.test(email))return fout(form.email,t.email);
    if(email.toLowerCase()!==email2.toLowerCase())return fout(form.email2,t.email2);
    var gratis=modus==='gratis';
    if(gratis){
      if((leeg=eersteLege(['voornaam'])))return fout(leeg,t.voornaam);
      if(!form.akkoord.checked)return fout(form.akkoord,t.vinkje);
    }else{
      if((leeg=eersteLege(['voornaam','familienaam','straat','postcode','gemeente'])))return fout(leeg,t.koper);
      if(!form.akkoord.checked)return fout(form.akkoord,t.vinkjes);
      if(!form.geen_herroeping.checked)return fout(form.geen_herroeping,t.vinkjes);
    }

    var gegevens={akkoord:true,geen_herroeping:!gratis,website:form.website.value,ingevuld_ms:Date.now()-geladen};
    ['feestnaam','begin_datum','begin_uur','eind_datum','eind_uur','email','email2','voornaam']
      .concat(gratis?[]:['familienaam','straat','postcode','gemeente','land'])
      .forEach(function(n){gegevens[n]=form[n].value.trim();});
    if(!gratis&&pakketten)gegevens.pakket=gekozen();
    if(herkomst){gegevens.via=herkomst.via;if(herkomst.f)gegevens.f=herkomst.f;}
    knop.disabled=true;meld(gratis?t.klaarzetten:t.wachten);
    fetch(adres,{method:'POST',headers:{'Content-Type':'application/json','apikey':sleutel},body:JSON.stringify(gegevens)})
    .then(function(r){return r.json().catch(function(){return {};});})
    .then(function(d){
      if(d.checkout_url&&/^https:\/\//.test(d.checkout_url)){
        // Mollie brengt de koper altijd terug naar de Nederlandse bedankpagina; die stuurt door naar het Engels.
        if(engels&&d.ref){try{localStorage.setItem('mm-feest-en',d.ref);}catch(e){}}
        location.assign(d.checkout_url);
        return;
      }
      knop.disabled=false;
      meld(d.fout?vertaal(d.fout):t.mislukt,'err');
      if(d.reden==='uit'){verkoop='dicht';toonStaat('dicht');}
    })
    .catch(function(){knop.disabled=false;meld(t.verbinding,'err');});
  });
  // Terug van de betaalpagina met de terugknop: de knop weer vrijgeven.
  window.addEventListener('pageshow',function(e){if(e.persisted){knop.disabled=false;meld('');}});

  // Gratis aanbod aan of uit: de html-klasse, de gratis-knoppen en welke knop in de kop de lichte is.
  function gratisPas(){
    var aan=!!gratisTot;
    document.documentElement.classList.toggle('gratis',aan);
    Array.prototype.forEach.call(document.querySelectorAll('[data-gratis]'),function(e){e.hidden=!aan||e.getAttribute('data-gratis')!=='aan';});
    var betaald=document.querySelector('.intro [data-kies=betaald]');
    if(betaald)betaald.classList.toggle('licht',aan);
    var aanvraag=document.querySelector('.intro [data-ben]');
    if(aanvraag)aanvraag.classList.toggle('licht',!aan);
  }
  // De gratis-datum in de teksten volgt het antwoord van de server (a.gratis_tot), zodat de pagina nooit iets anders belooft dan
  // wat de server toelaat. Zonder antwoord blijft de datum uit de html staan.
  var MAANDEN=engels?['January','February','March','April','May','June','July','August','September','October','November','December']
    :['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
  function zetGratisDatum(iso){
    var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(iso||'');
    if(!m)return;
    var dag=String(Number(m[3])), maand=MAANDEN[Number(m[2])-1];
    if(!maand)return;
    var vorm={kort:dag+'\u00a0'+maand,lang:dag+' '+maand+' '+m[1],num:m[3]+'-'+m[2]+'-'+m[1]};
    Array.prototype.forEach.call(document.querySelectorAll('[data-gt]'),function(e){var v=vorm[e.getAttribute('data-gt')];if(v)e.textContent=v;});
  }
  function naarKopen(){if(location.hash==='#kopen'){var k=document.getElementById('kopen');if(k&&!k.hidden)k.scrollIntoView();}}

  // Beginstaat, meteen en zonder server: de datum in Belgische tijd bepaalt of het gratis aanbod er nog is.
  pakketten=STANDAARD_PAKKETTEN;
  gratisTot=vandaag()<=STANDAARD_GRATIS_TOT?STANDAARD_GRATIS_TOT:'';
  toonStaat('wacht');
  gratisPas();
  zetModus(gratisTot?'gratis':'betaald');
  naarKopen();

  function dicht(){
    if(verkoop==='open')return;
    verkoop='dicht';toonStaat('dicht');
  }
  // Het antwoord van de server is de baas.
  function verwerk(a){
    if(!a||a.open!==true){verkoop='dicht';toonStaat('dicht');return;}
    var prijs=String(a.prijs||'4.95');
    prijs=engels?prijs:prijs.replace('.',',');
    Array.prototype.forEach.call(document.querySelectorAll('[data-prijs],[data-koopprijs]'),function(e){e.textContent=prijs;});
    Array.prototype.forEach.call(document.querySelectorAll('[data-gasten]'),function(e){e.textContent=a.gasten;});
    if(a.open_dagen!=null)Array.prototype.forEach.call(document.querySelectorAll('[data-dagen]'),function(e){e.textContent=a.open_dagen;});
    vanaf=a.vanaf||'';tot=a.tot||'';
    if(Array.isArray(a.pakketten)&&a.pakketten.length){
      pakketten=a.pakketten;
      pakketten.forEach(function(p){
        Array.prototype.forEach.call(document.querySelectorAll('[data-pakket-prijs="'+p.pakket+'"]'),function(e){e.textContent=bedrag(p.prijs);});
        Array.prototype.forEach.call(document.querySelectorAll('[data-pakket-gasten="'+p.pakket+'"]'),function(e){e.textContent=p.gasten;});
      });
      toonPrijs();
    }else pakketten=null;
    gratisTot=a.gratis_tot&&a.gratis_tot>=vandaag()?a.gratis_tot:'';
    zetGratisDatum(a.gratis_tot);
    verkoop='open';
    toonStaat('open');
    gratisPas();
    // Gratis: de site noemt 30 gasten (besluit Marcel 1-12); de database laat bewust 50 toe, dus a.gratis_gasten niet tonen.
    // Wie al een datum invulde of zelf koos, houdt dat.
    var d=form.begin_datum.value, doel;
    if(!gratisTot||(d&&d>gratisTot))doel='betaald';
    else doel=eigenKeuze?modus:'gratis';
    zetModus(doel);
    if(wachtOpStatus){wachtOpStatus=false;meld(t.klaar);}
    naarKopen();
  }

  // De vraag naar de verkoopstatus. De pagina heeft de vraag al in de head gestart (window.feestVraag); zonder dat (oudere html) vragen we ze hier.
  var vroeg=window.feestVraag, begin=vroeg&&vroeg.t?vroeg.t:Date.now();
  function haal(){
    return fetch(adres,{headers:{'apikey':sleutel}})
      .then(function(r){return r.ok?r.json():null;})
      .catch(function(){return null;});
  }
  function vraag(poging){
    var p=poging===0&&vroeg&&vroeg.p?vroeg.p:haal();
    p.then(function(a){
      if(a)return verwerk(a); // ook een laat antwoord telt: het herstelt een melding die na de wachttijd kwam
      // Mislukt: één nieuwe poging als er nog tijd is, anders is kopen nu niet mogelijk.
      if(poging===0&&Date.now()-begin<WACHT_MS-2000)setTimeout(function(){vraag(1);},800);
      else dicht();
    });
  }
  setTimeout(dicht,Math.max(0,WACHT_MS-(Date.now()-begin)));
  vraag(0);
})();
