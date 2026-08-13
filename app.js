/* ============================================================
   Azure — Carte mémoire de la hiérarchie
   Comportement (amélioration progressive)
   ------------------------------------------------------------
   Sans ce script, la page reste entièrement lisible : tous les
   blocs sont visibles et le schéma se lit en entier.
     1. Apparition au défilement
     2. Schéma d'emboîtement : sélection d'une portée
     3. Mode révision : masquer les réponses, se tester
     4. Thème : papier clair ou blueprint sombre
   ============================================================ */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ---------- 1. Apparition au défilement ---------- */
  (function reveal() {
    var targets = document.querySelectorAll('.reveal');

    // Pas d'animation possible / souhaitée → on laisse tout affiché.
    if (reduceMotion || !('IntersectionObserver' in window) || !targets.length) return;

    // Signale au CSS qu'il peut masquer les blocs avant leur apparition.
    document.documentElement.classList.add('js-reveal');

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    targets.forEach(function (el, i) {
      // Léger décalage en cascade, plafonné pour ne jamais faire attendre.
      el.style.setProperty('--reveal-delay', Math.min(i, 4) * 0.05 + 's');
      observer.observe(el);
    });
  })();


  /* ---------- 2. Schéma d'emboîtement ---------- */
  (function scheme() {
    var root = document.getElementById('scheme');
    var readout = document.getElementById('readout');
    if (!root || !readout) return;

    var levels = root.querySelectorAll('.lvl');
    if (!levels.length) return;

    // « scope » = ce que ce niveau contient, lui compris.
    // La ressource (5) est dans toutes les portées : c'est la charnière.
    var DATA = {
      1: {
        name: 'Racine du tenant', en: 'Tenant Root Group',
        scope: [1, 2, 3, 4, 5],
        holds: 'Tous les groupes d\'administration, donc tout le reste',
        power: 'Une policy posée ici s\'applique à 100 % du tenant. Rien n\'y échappe.'
      },
      2: {
        name: 'Groupes d\'administration', en: 'Management Groups',
        scope: [2, 3, 4, 5],
        holds: 'D\'autres groupes d\'administration et des abonnements',
        power: 'Le bon niveau pour un RBAC et des policies qui valent pour plusieurs abonnements à la fois.'
      },
      3: {
        name: 'Abonnements', en: 'Subscriptions',
        scope: [3, 4, 5],
        holds: 'Des groupes de ressources',
        power: 'La limite de facturation : une facture, des quotas, un budget.'
      },
      4: {
        name: 'Groupes de ressources', en: 'Resource Groups',
        scope: [4, 5],
        holds: 'Des ressources',
        power: 'Un cycle de vie commun : on déploie et on supprime en bloc.'
      },
      5: {
        name: 'Ressource', en: 'Resources',
        scope: [5],
        holds: 'Rien — c\'est la brique concrète, le bout de la chaîne',
        power: 'Le seul objet des deux côtés : il appartient à un groupe de ressources et il tourne dans une région. C\'est lui qui décide de sa résilience.'
      },
      6: {
        name: 'Régions Azure', en: 'Regions',
        scope: [6, 7, 8, 5],
        holds: 'Plusieurs zones de disponibilité',
        power: 'L\'échelle du « où » : latence, souveraineté des données, services disponibles.'
      },
      7: {
        name: 'Zones de disponibilité', en: 'Availability Zones',
        scope: [7, 8, 5],
        holds: 'Un groupe de centres de données',
        power: 'Isolées en électricité, réseau et refroidissement. Une panne de zone n\'atteint pas les autres.'
      },
      8: {
        name: 'Centres de données', en: 'Datacenters',
        scope: [8, 5],
        holds: 'Les clusters physiques',
        power: 'Le matériel réel, synchronisé à faible latence au sein d\'une même zone.'
      }
    };

    var HINT = readout.innerHTML;
    var pinned = null;

    function render(id) {
      if (!id) {
        readout.innerHTML = HINT;
        return;
      }
      var d = DATA[id];
      readout.innerHTML =
        '<p class="ro-title">' + d.name + ' <em>' + d.en + '</em></p>' +
        '<span class="ro-k">Contient</span><span class="ro-v">' + d.holds + '</span>' +
        '<span class="ro-k">Sa portée</span><span class="ro-v">' + d.power + '</span>';
    }

    function apply(id) {
      var scope = id ? DATA[id].scope : [];

      levels.forEach(function (el) {
        var n = Number(el.dataset.level);
        el.classList.toggle('is-sel', n === id);
        el.classList.toggle('in-scope', scope.indexOf(n) !== -1);
        el.setAttribute('aria-pressed', String(pinned === n));
      });

      // Écho sur la fiche détaillée correspondante, plus bas dans la page.
      document.querySelectorAll('.tier[data-level]').forEach(function (tier) {
        tier.classList.toggle('is-linked', Number(tier.dataset.level) === id);
      });

      root.classList.toggle('is-active', Boolean(id));
      render(id);
    }

    levels.forEach(function (el) {
      var id = Number(el.dataset.level);

      el.addEventListener('pointerenter', function () { apply(id); });
      el.addEventListener('focus', function () { apply(id); });

      el.addEventListener('click', function () {
        pinned = (pinned === id) ? null : id;
        apply(pinned || id);
      });

      // Un élément SVG focusable n'est pas un <button> : on câble les touches.
      el.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        el.click();
      });
    });

    // En quittant le schéma, on revient à la portée épinglée — ou à rien.
    root.addEventListener('pointerleave', function () { apply(pinned); });
    root.addEventListener('focusout', function (e) {
      if (!root.contains(e.relatedTarget)) apply(pinned);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && pinned) { pinned = null; apply(null); }
    });

    apply(null); // état de départ : rien de sélectionné, aria-pressed posé partout

    // L'emboîtement se joue une fois, à la première vue : la racine d'abord,
    // chaque portée ensuite, la ressource en dernier. Puis on retire la classe —
    // sinon l'animation, prioritaire dans la cascade, figerait l'opacité et
    // bloquerait l'estompage de la sélection.
    if (!reduceMotion && 'IntersectionObserver' in window) {
      var draw = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        draw.disconnect();
        root.classList.add('is-drawing');
        setTimeout(function () { root.classList.remove('is-drawing'); }, 1000);
      }, { threshold: 0.25 });
      draw.observe(root);
    }
  })();


  /* ---------- 3. Mode révision ---------- */
  (function quiz() {
    var bar = document.getElementById('modes');
    var toggle = document.getElementById('quiz-toggle');
    var state = document.getElementById('quiz-state');
    var reset = document.getElementById('quiz-reset');
    if (!bar || !toggle || !state || !reset) return;

    // Les réponses : ce qui explique. Les titres, eux, restent nets — ce sont les questions.
    var answers = document.querySelectorAll(
      '.card .role, .card .tags, .fam p, .map-row .v'
    );
    if (!answers.length) return;

    // Une fiche = une seule réponse, même si elle tient en deux blocs
    // (la définition et ses tags se dévoilent ensemble).
    var groups = [];
    answers.forEach(function (el) {
      var owner = el.closest('.card, .fam, .map-row') || el;
      var group = groups.filter(function (g) { return g.owner === owner; })[0];
      if (!group) { group = { owner: owner, parts: [] }; groups.push(group); }
      group.parts.push(el);
      el._group = group;
    });

    var total = groups.length;
    var on = false;

    function count() {
      return groups.filter(function (g) { return g.done; }).length;
    }

    function refresh() {
      var found = count();
      state.innerHTML = '<b>' + found + '</b> / ' + total + ' révélées';
      reset.hidden = found === 0;
    }

    function mask(el) {
      if (el._group) el._group.done = false;
      el.classList.add('masked');
      el.classList.remove('revealed');
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-expanded', 'false');
      el.setAttribute('aria-label', 'Réponse masquée — révéler');
    }

    function unmask(el, forGood) {
      el.classList.remove('masked');
      if (forGood) {
        // Sortie du mode révision : on rend l'élément à son état d'origine.
        el.classList.remove('revealed');
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
        el.removeAttribute('aria-expanded');
        el.removeAttribute('aria-label');
        return;
      }
      el.classList.add('revealed');
      el.setAttribute('aria-expanded', 'true');
      el.removeAttribute('aria-label');
      el.removeAttribute('tabindex');
    }

    function setMode(next) {
      on = next;
      document.body.classList.toggle('mode-quiz', on);
      toggle.setAttribute('aria-pressed', String(on));
      toggle.textContent = on ? 'Quitter la révision' : 'Mode révision';
      state.hidden = !on;

      answers.forEach(function (el) { on ? mask(el) : unmask(el, true); });

      if (on) refresh(); else reset.hidden = true;
    }

    // Révélation à la carte : on ne dévoile que la fiche qu'on regarde.
    answers.forEach(function (el) {
      el.addEventListener('click', function () {
        if (!on || el.classList.contains('revealed')) return;
        el._group.done = true;
        el._group.parts.forEach(function (part) { unmask(part, false); });
        refresh();
      });
      el.addEventListener('keydown', function (e) {
        if (!on || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        el.click();
      });
    });

    toggle.addEventListener('click', function () { setMode(!on); });
    reset.addEventListener('click', function () {
      answers.forEach(mask);
      refresh();
      toggle.focus();
    });

    bar.hidden = false; // le JS tourne : la barre a un sens
  })();


  /* ---------- 4. Thème ---------- */
  (function theme() {
    var btn = document.getElementById('theme-toggle');
    var bar = document.getElementById('modes');
    if (!btn) return;

    var KEY = 'azure-carte-theme';
    var system = window.matchMedia('(prefers-color-scheme: dark)');

    function store(value) {
      try {
        if (value) localStorage.setItem(KEY, value);
        else localStorage.removeItem(KEY);
      } catch (e) { /* stockage refusé : le choix vaut pour la session */ }
    }

    // Sans choix explicite, c'est la préférence du système qui décide.
    function isDark() {
      var chosen = document.documentElement.dataset.theme;
      return chosen ? chosen === 'dark' : system.matches;
    }

    function label() {
      var dark = isDark();
      btn.setAttribute('aria-pressed', String(dark));
      // Le bouton annonce l'état d'arrivée, pas celui où l'on est.
      btn.textContent = dark ? 'Papier' : 'Blueprint';
      btn.setAttribute('aria-label',
        dark ? 'Passer au thème papier clair' : 'Passer au thème blueprint sombre');
    }

    btn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      store(next);
      label();
    });

    // Tant qu'aucun choix n'est posé, on suit le système en direct.
    system.addEventListener('change', function () {
      if (!document.documentElement.dataset.theme) label();
    });

    label();
    if (bar) bar.hidden = false;
  })();
})();
