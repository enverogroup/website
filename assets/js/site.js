/* Script van de site: beweging en interactie. Alles is een toevoeging; zonder dit script is alle inhoud zichtbaar.
   evStart(root) werkt op een document, een shadow root of een los element. */
function evStart(root, opt) {
  opt = opt || {};
  var q = function (s, el) { return [].slice.call((el || root).querySelectorAll(s)); };
  var rustig = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var eens = function (el, naam) { var k = 'ev' + naam; if (el[k]) return false; el[k] = 1; return true; };


  q('[data-ev-jaarringen]').forEach(function(blok){
    if(!eens(blok,'JaarRingen'))return;
    var buttons=q('[data-jr-node]',blok), panels=q('[data-jr-panel]',blok), rings=q('[data-ring].ev-jr-ring',blok), graph=blok.querySelector('.ev-jr-inner');
    if(!buttons.length)return;
    function select(i){buttons.forEach(function(b,j){b.setAttribute('aria-pressed',String(i===j));});panels.forEach(function(p,j){p.hidden=i!==j;});rings.forEach(function(r){r.classList.toggle('selected',r.dataset.ring===buttons[i].dataset.ring);});}
    buttons.forEach(function(b,i){b.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')select(i);});b.addEventListener('focus',function(){select(i);});b.addEventListener('click',function(){select(i);});b.addEventListener('keydown',function(e){var d=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;if(d){e.preventDefault();buttons[(i+d+buttons.length)%buttons.length].focus();}});});
    select(buttons.length-1);
    if(!rustig&&opt.beweging!==false&&graph){if('IntersectionObserver' in window){var obs=new IntersectionObserver(function(entries){if(entries.some(function(e){return e.isIntersecting;})){graph.classList.add('ev-jr-grow');obs.disconnect();}},{threshold:.2});obs.observe(graph);}else graph.classList.add('ev-jr-grow');}
  });

  /* Tabbladen, keten van stappen en keuzehulp: een rij knoppen met een paneel per knop. */
  q('[data-ev-tabs]').forEach(function (blok) {
    if (!eens(blok, 'Tabs')) return;
    var lijst = blok.querySelector('[role="tablist"]');
    var tabs = q('[role="tab"]', blok);
    var panelen = q('[role="tabpanel"]', blok);
    if (!lijst || !tabs.length) return;
    var leegStart = blok.hasAttribute('data-ev-leeg-start');
    var uitleg = blok.querySelector('[data-ev-uitleg]');
    lijst.hidden = false;
    blok.classList.add('ev-tabs-actief');
    function kies(i, focus) {
      tabs.forEach(function (t, n) { var aan = n === i; t.setAttribute('aria-selected', aan ? 'true' : 'false'); t.tabIndex = aan || (i < 0 && n === 0) ? 0 : -1; if (panelen[n]) panelen[n].hidden = !aan; });
      if (uitleg) uitleg.hidden = i >= 0;
      if (focus && tabs[i]) tabs[i].focus();
    }
    tabs.forEach(function (t, n) {
      t.addEventListener('click', function () { kies(n); });
      t.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : ((e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0);
        if (d) { e.preventDefault(); kies((n + d + tabs.length) % tabs.length, true); }
        if (e.key === 'Home') { e.preventDefault(); kies(0, true); }
        if (e.key === 'End') { e.preventDefault(); kies(tabs.length - 1, true); }
      });
    });
    kies(leegStart ? -1 : 0);
  });

  /* Cijfers rollen een keer in beeld, zoals een mechanische teller. Niet in de bouwer, niet bij "minder beweging";
     zonder script staat het cijfer er gewoon. Schermlezers krijgen het cijfer als tekst. */
  q('[data-ev-rollen]').forEach(function (blok) {
    if (!eens(blok, 'Rol') || rustig || opt.beweging === false || blok.hasAttribute('data-b-id') || !('IntersectionObserver' in window)) return;
    var rollen = [];
    q('.ev-cijfer', blok).forEach(function (el, ei) {
      var t = el.textContent; if (!/\d/.test(t) || /\[/.test(t)) return;
      var vh = document.createElement('span'); vh.className = 'ev-vh'; vh.textContent = t;
      var rol = document.createElement('span'); rol.className = 'ev-rol'; rol.setAttribute('aria-hidden', 'true'); var n = 0;
      t.split('').forEach(function (c) {
        if (/\d/.test(c)) {
          var k = document.createElement('span'); k.className = 'ev-rol-c'; var b = document.createElement('span'); b.className = 'ev-rol-b';
          b.style.setProperty('--n', c === '0' ? 10 : +c); b.style.transitionDelay = (ei * 140 + n * 110) + 'ms';
          for (var d = 0; d <= 10; d++) { var s = document.createElement('span'); s.textContent = d % 10; b.appendChild(s); }
          k.appendChild(b); rol.appendChild(k); n++;
        } else { var x = document.createElement('span'); x.textContent = c === ' ' ? '\u00a0' : c; rol.appendChild(x); }
      });
      el.textContent = ''; el.appendChild(vh); el.appendChild(rol); rollen.push(rol);
    });
    if (!rollen.length) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { rollen.forEach(function (r) { r.classList.add('is-aan'); }); io.disconnect(); } }); }, { threshold: .3 });
    io.observe(blok);
  });

  /* Pijlers: er staat er steeds een open; de ringen van die pijler en de pijlers ervoor kleuren mee.
     Zonder dit script staan alle teksten open en zijn alle ringen gekleurd. */
  q('[data-ev-pijlers]').forEach(function (blok) {
    if (!eens(blok, 'Pijlers')) return;
    var knoppen = q('[data-ev-pijler]', blok), groepen = q('svg[data-ev-groep]', blok);
    if (!knoppen.length) return;
    var nu = 1;
    function zet(open) {
      knoppen.forEach(function (k) {
        var aan = +k.getAttribute('data-ev-pijler') === open;
        k.setAttribute('aria-expanded', aan ? 'true' : 'false');
        var lijf = root.getElementById ? root.getElementById(k.getAttribute('aria-controls')) : blok.querySelector('#' + k.getAttribute('aria-controls'));
        if (lijf) lijf.hidden = !aan;
      });
      groepen.forEach(function (g) {
        var toon = +g.getAttribute('data-ev-groep') <= open, was = !g.hasAttribute('hidden');
        if (toon) g.removeAttribute('hidden'); else g.setAttribute('hidden', '');
        if (toon && !was && !rustig) { g.classList.remove('ev-groei'); void g.getBoundingClientRect(); g.classList.add('ev-groei'); }
      });
    }
    knoppen.forEach(function (k) { k.addEventListener('click', function () { var n = +k.getAttribute('data-ev-pijler'); nu = nu === n ? 0 : n; zet(nu); }); });
    zet(nu);
  });

  /* Filter: knoppen uit de categorieen die in de pagina staan. */
  q('[data-ev-filter]').forEach(function (blok) {
    if (!eens(blok, 'Filter')) return;
    var balk = blok.querySelector('.ev-filter');
    var items = q('[data-cat]', blok);
    if (!balk || !items.length) return;
    var cats = [];
    items.forEach(function (it) { var c = it.getAttribute('data-cat'); if (c && cats.indexOf(c) < 0) cats.push(c); });
    if (cats.length < 2) return;
    balk.textContent = '';
    ['Alles'].concat(cats).forEach(function (c, n) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = c; b.setAttribute('aria-pressed', n === 0 ? 'true' : 'false');
      b.addEventListener('click', function () {
        q('button', balk).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        items.forEach(function (it) { it.hidden = n !== 0 && it.getAttribute('data-cat') !== c; });
      });
      balk.appendChild(b);
    });
    balk.hidden = false;
  });

  /* Vragenlijst met uitkomst: aanstrepen en tellen, zonder iets op te slaan of te versturen. */
  q('[data-ev-check]').forEach(function (blok) {
    if (!eens(blok, 'Check')) return;
    var knoppen = q('.ev-zc-stelling', blok);
    var kop = blok.querySelector('.ev-zc-stand');
    var tekst = blok.querySelector('.ev-zc-uitkomst');
    var gat = blok.querySelector('.ev-zc-gat');
    var uit = q('.ev-zc-uitkomsten [data-vanaf]', blok).map(function (li) { return { vanaf: +li.getAttribute('data-vanaf'), tekst: li.textContent }; }).sort(function (a, b) { return a.vanaf - b.vanaf; });
    var lijst = blok.querySelector('.ev-zc-uitkomsten');
    if (!knoppen.length || !kop) return;
    if (lijst) lijst.hidden = true;
    blok.classList.add('ev-zc-actief');
    function tel() {
      var n = 0, per = {};
      knoppen.forEach(function (k) { var g = k.getAttribute('data-g'); per[g] = per[g] || 0; if (k.getAttribute('aria-pressed') === 'true') { n++; per[g]++; } });
      kop.textContent = n + ' van ' + knoppen.length + ' aangestreept';
      var t = ''; uit.forEach(function (u) { if (n >= u.vanaf) t = u.tekst; });
      if (tekst) tekst.textContent = t;
      q('[data-ev-teller]', blok).forEach(function (el) { var g = el.getAttribute('data-ev-teller'); var tot = knoppen.filter(function (k) { return k.getAttribute('data-g') === g; }).length; el.textContent = (per[g] || 0) + ' van ' + tot; });
      q('.ev-zc-ring', blok).forEach(function (r) { var k = knoppen[+r.getAttribute('data-i')]; r.classList.toggle('is-aan', !!k && k.getAttribute('aria-pressed') === 'true'); });
      if (gat) {
        var delen = [];
        if (n >= 3) q('[data-ev-leeg]', blok).forEach(function (el) { if (!per[el.getAttribute('data-ev-leeg')]) delen.push(el.textContent); });
        gat.textContent = delen.join(' ');
      }
    }
    knoppen.forEach(function (k) { k.disabled = false; k.addEventListener('click', function () { k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); tel(); }); });
    tel();
  });

  /* Blokken komen rustig in beeld. Bij "minder beweging" of zonder IntersectionObserver gebeurt er niets. */
  if (opt.beweging !== false && !rustig && 'IntersectionObserver' in window) {
    var pagina = root.querySelector ? (root.querySelector('.ev-pagina') || (root.classList && root.classList.contains('ev-pagina') ? root : null)) : null;
    if (pagina && eens(pagina, 'Beweging')) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ev-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
      pagina.classList.add('ev-js');
      q('.ev-blok', pagina).forEach(function (b) { io.observe(b); });
    }
  }
}

(function(){var start=evStart;evStart=function(root,opt){start(root,opt);var doc=root.nodeType===9?root:null;if(!doc)return;var win=doc.defaultView;if(!win)return;var header=doc.querySelector('.ev-header');if(header&&!header.ev21Sticky){header.ev21Sticky=true;header.classList.add('ev-v21-sticky');var last=win.scrollY||0;win.addEventListener('scroll',function(){var now=Math.max(0,win.scrollY);if(now<100||now<last-5)header.classList.remove('ev-v21-hidden');else if(now>last+5)header.classList.add('ev-v21-hidden');if(Math.abs(now-last)>5)last=now;},{passive:true});}var select=doc.querySelector('[data-ev-gesprek-select]');if(select){var choose=function(anchor){var o=Array.from(select.options).find(function(o){return o.dataset.gesprek===anchor});if(o)select.value=o.value;};win.ev21ChoosePerson=choose;choose(win.location.hash.slice(1));win.addEventListener('hashchange',function(){choose(win.location.hash.slice(1))});var f=select.closest('form');if(f&&f.hasAttribute('data-ev-geen-formulier'))f.addEventListener('submit',function(e){e.preventDefault()});}};})();
(function(){var start=evStart;evStart=function(root,opt){start(root,opt);var doc=root.nodeType===9?root:null;if(!doc)return;var f=doc.querySelector('form.ev-v21-form[data-ev-geen-formulier]');if(!f||f.ev25Mail)return;f.ev25Mail=true;var button=f.querySelector('[data-ev-mail-button]');if(button)button.disabled=false;f.addEventListener('submit',function(e){e.preventDefault();if(!f.reportValidity())return;var d=new FormData(f);var lines=['Naam: '+d.get('naam'),'Organisatie: '+d.get('organisatie'),'E-mailadres: '+d.get('email'),'Telefoonnummer: '+d.get('telefoon'),'Gesprekspartner: '+d.get('gesprekspartner'),'','Bericht:',d.get('bericht')];var subject='Kennismaken met Envero';var href='mailto:info@enverogroup.nl?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\r\n'));doc.defaultView.location.href=href;});};})();
evStart(document);
