/* Les dix questions des pages de notions. Elles viennent du moteur de l'appli.
   Rien n'est enregistré ni envoyé : tout se passe dans la page. */
(function () {
  'use strict';
  var racine = document.getElementById('exo');
  var source = document.getElementById('banque');
  if (!racine || !source) return;
  var BANQUE = JSON.parse(source.textContent);
  var serie, i, etoiles, essais, fini;

  function el(tag, cls, txt) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (txt != null) x.textContent = txt;
    return x;
  }
  function melanger(t) {
    t = t.slice();
    for (var k = t.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)); var v = t[k]; t[k] = t[j]; t[j] = v; }
    return t;
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
  }
  function phrase(txt) {
    // « ___ » devient une case vide bien visible.
    var p = el('p', 'exo-phrase');
    String(txt).split('___').forEach(function (morceau, k) {
      if (k) p.appendChild(el('span', 'exo-trou', '    '));
      p.appendChild(document.createTextNode(morceau));
    });
    return p;
  }

  function nouvelleSerie() {
    serie = melanger(BANQUE).slice(0, 10);
    i = 0; etoiles = 0;
    montrer();
  }

  function montrer() {
    var q = serie[i];
    essais = 0; fini = false;
    racine.innerHTML = '';
    var barre = el('div', 'exo-barre');
    barre.appendChild(el('span', '', 'Question ' + (i + 1) + ' sur ' + serie.length));
    barre.appendChild(el('span', 'exo-etoiles', '★ ' + etoiles));
    racine.appendChild(barre);

    var scene = el('div', 'exo-scene');
    if (q.c) scene.appendChild(el('p', 'exo-consigne', q.c));
    if (q.a.emoji) scene.appendChild(el('p', 'exo-emoji', q.a.emoji));
    if (q.a.texte) scene.appendChild(el('p', 'exo-texte', q.a.texte));
    if (q.a.phrase) scene.appendChild(phrase(q.a.phrase));
    if (q.a.question) scene.appendChild(el('p', 'exo-question', q.a.question));
    racine.appendChild(scene);

    var rep = el('div', 'exo-reponses');
    var note = el('p', 'exo-note');
    note.setAttribute('role', 'status');
    if (q.m === 'choix') {
      var longues = q.ch.some(function (c) { return (c[0] || '').length > 8; });
      if (longues) rep.className += ' longues';
      q.ch.forEach(function (c) {
        var b = el('button', c[1] && !c[0] ? 'emoji' : '', c[0] || c[1]);
        b.type = 'button';
        if (c[1] && !c[0]) b.setAttribute('aria-label', c[2]);
        b.dataset.v = c[2];
        b.addEventListener('click', function () { if (!fini) repondre(norm(c[2]) === norm(q.r), b); });
        rep.appendChild(b);
      });
    } else {
      var f = el('form', 'exo-saisie');
      var inp = el('input');
      inp.type = 'text';
      inp.autocomplete = 'off';
      inp.setAttribute('autocapitalize', 'off');
      inp.setAttribute('spellcheck', 'false');
      inp.setAttribute('aria-label', 'Ta réponse');
      if (q.m === 'nombre') inp.setAttribute('inputmode', q.v ? 'decimal' : 'numeric');
      var ok = el('button', '', 'Valider');
      ok.type = 'submit';
      f.appendChild(inp); f.appendChild(ok);
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (fini || !inp.value.trim()) return;
        var juste;
        if (q.m === 'nombre') {
          var x = parseFloat(inp.value.replace(/\s/g, '').replace(',', '.'));
          juste = !isNaN(x) && Math.abs(x - Number(q.r)) < 1e-9;
        } else juste = norm(inp.value) === norm(q.r);
        repondre(juste, null);
        if (!juste && !fini) { inp.value = ''; inp.focus(); }
      });
      rep.appendChild(f);
      setTimeout(function () { if (window.innerWidth > 700) inp.focus(); }, 0);
    }
    racine.appendChild(rep);
    racine.appendChild(note);

    function repondre(juste, bouton) {
      essais++;
      if (juste) {
        if (essais === 1) etoiles++;
        note.textContent = essais === 1 ? 'Bravo ! Une étoile de plus.' : 'Oui, c’est ça.';
        note.className = 'exo-note bien';
        terminer(bouton);
      } else if (essais === 1) {
        note.textContent = 'Pas tout à fait. Essaie encore.';
        note.className = 'exo-note';
        if (bouton) { bouton.disabled = true; bouton.classList.add('ecartee'); }
      } else {
        note.textContent = q.d;
        note.className = 'exo-note';
        terminer(null);
      }
    }

    function terminer() {
      fini = true;
      racine.querySelector('.exo-etoiles').textContent = '★ ' + etoiles;
      Array.prototype.forEach.call(rep.querySelectorAll('button'), function (b) {
        b.disabled = true;
        if (b.dataset.v != null && norm(b.dataset.v) === norm(q.r)) b.classList.add('bonne');
      });
      var inp = rep.querySelector('input');
      if (inp) inp.disabled = true;
      var suite = el('button', 'exo-suite', i + 1 < serie.length ? 'Question suivante' : 'Voir mes étoiles');
      suite.type = 'button';
      suite.addEventListener('click', function () {
        i++;
        if (i < serie.length) montrer(); else bilan();
      });
      racine.appendChild(suite);
      suite.focus({ preventScroll: true });
    }
  }

  function bilan() {
    racine.innerHTML = '';
    var s = el('div', 'exo-scene exo-fin');
    s.appendChild(el('p', 'exo-texte', '★ ' + etoiles + ' sur ' + serie.length));
    s.appendChild(el('p', 'exo-consigne', etoiles >= 8 ? 'Très bien ! Cette notion est presque sue.' :
      etoiles >= 5 ? 'C’est bien parti. Encore une série pour s’entraîner ?' : 'On relit la règle juste en dessous, puis on recommence.'));
    racine.appendChild(s);
    var b = el('button', 'exo-suite', 'Dix autres questions');
    b.type = 'button';
    b.addEventListener('click', nouvelleSerie);
    racine.appendChild(b);
    var p = el('p', 'exo-note');
    p.innerHTML = 'Chaque soir, dix questions comme celles-ci dans l’appli Grignou : <a href="https://apps.apple.com/fr/app/id6836298676">App Store</a> · <a href="https://play.google.com/store/apps/details?id=fr.grignou.app">Google Play</a>';
    racine.appendChild(p);
  }

  nouvelleSerie();
})();
