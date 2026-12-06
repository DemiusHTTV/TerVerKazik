/*
 * Stage 18: sidebar casino widget extras.
 * The widget HTML comes from wizardofodds.com (bonuses/external and adverts/external).
 * This adds, per casino row:
 *   - a "Review" button left of "Play", linking to the casino's review on wizardofodds.com
 *   - an (i) button after the bonus text that opens a small terms pop-up
 * The casino links themselves (logo, bonus text and Play) are left exactly as delivered.
 */
(function () {
  'use strict';

  var REVIEW_BASE = 'https://wizardofodds.com/online-casinos/reviews/';
  var pop = null, popOwner = null, uid = 0;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function clean(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  /* "https://wizardofodds.com/click/fair-go-casino..." -> review URL */
  function reviewFromClick(href) {
    var m = /^https:\/\/wizardofodds\.com\/click\/([a-z0-9-]+)/i.exec(href || '');
    return m ? REVIEW_BASE + m[1].toLowerCase() + '/' : '';
  }

  /* "https://wizardofodds.com/online-casinos/reviews/x/..." -> clean review URL */
  function reviewFromReview(href) {
    var m = /^https:\/\/wizardofodds\.com\/online-casinos\/reviews\/([a-z0-9-]+)\//i.exec(href || '');
    return m ? REVIEW_BASE + m[1].toLowerCase() + '/' : '';
  }

  /* "250xB&D" -> "250x bonus + deposit" */
  function wagering(raw) {
    raw = clean(raw);
    if (!raw) return '';
    var m = /^(\d+(?:\.\d+)?)\s*x\s*(B\s*&\s*D|B\+D|D\s*&\s*B|B|D)?$/i.exec(raw);
    if (!m) return raw;
    var what = (m[2] || '').toUpperCase().replace(/\s/g, '');
    var label = what === 'B' ? 'bonus' : what === 'D' ? 'deposit' : what ? 'bonus + deposit' : '';
    return m[1] + 'x' + (label ? ' ' + label : '');
  }

  function reviewButton(url, name) {
    var a = el('a', 'button wov-cw-review', 'Review');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', name + ' review');
    return a;
  }

  function infoButton(data) {
    var b = el('button', 'wov-cw-info');
    b.type = 'button';
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', 'Bonus terms for ' + data.name);
    b.innerHTML = '<i class="fa fa-info" aria-hidden="true"></i>';
    b._wovTerms = data;
    return b;
  }

  /* ---------- the pop-up ---------- */

  function closePop(focusBack) {
    if (!pop) return;
    pop.parentNode && pop.parentNode.removeChild(pop);
    if (popOwner) {
      popOwner.setAttribute('aria-expanded', 'false');
      if (focusBack) popOwner.focus();
    }
    pop = null;
    popOwner = null;
  }

  function row(icon, label, value) {
    var li = el('li');
    li.appendChild(el('i', 'fa ' + icon)).setAttribute('aria-hidden', 'true');
    var t = el('span');
    if (label) t.appendChild(el('strong', '', label + ' '));
    t.appendChild(document.createTextNode(value));
    li.appendChild(t);
    return li;
  }

  function placePop(btn) {
    if (!pop) return;
    var r = btn.getBoundingClientRect();
    var vw = document.documentElement.clientWidth;
    if (vw < 576) {
      pop.classList.add('is-sheet');
      pop.style.left = pop.style.top = '';
      return;
    }
    pop.classList.remove('is-sheet', 'is-above');
    var w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12));
    var top = r.bottom + 10;
    if (top + h > window.innerHeight - 8 && r.top - h - 10 > 8) {
      top = r.top - h - 10;
      pop.classList.add('is-above');
    }
    pop.style.left = left + window.pageXOffset + 'px';
    pop.style.top = top + window.pageYOffset + 'px';
    pop.style.setProperty('--wov-cw-arrow', (r.left + r.width / 2 - left) + 'px');
  }

  function openPop(btn) {
    if (popOwner === btn) { closePop(true); return; }
    closePop(false);
    var d = btn._wovTerms;
    var id = 'wov-cw-pop-' + (++uid);

    pop = el('div', 'wov-cw-pop');
    pop.id = id;
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-labelledby', id + '-h');

    var head = el('div', 'wov-cw-pop-head');
    var h = el('p', 'wov-cw-pop-title', d.name + ' bonus terms');
    h.id = id + '-h';
    head.appendChild(h);
    var x = el('button', 'wov-cw-pop-close');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    x.innerHTML = '<i class="fa fa-times" aria-hidden="true"></i>';
    x.addEventListener('click', function () { closePop(true); });
    head.appendChild(x);
    pop.appendChild(head);

    if (d.bonus) pop.appendChild(el('p', 'wov-cw-pop-offer', d.bonus));

    var ul = el('ul', 'wov-cw-pop-list');
    if (d.wager) ul.appendChild(row('fa-refresh', 'Wagering:', d.wager));
    ul.appendChild(row('fa-user', '', '18+ only. Offer availability can depend on your country.'));
    ul.appendChild(row('fa-file-text-o', '', 'Full terms and conditions apply. Read them at the casino before you deposit.'));
    pop.appendChild(ul);

    if (d.review) {
      var more = el('a', 'wov-cw-pop-more', 'Full bonus details in our review');
      more.href = d.review + '#bonus-block';
      more.target = '_blank';
      more.rel = 'noopener';
      more.appendChild(el('i', 'fa fa-angle-right')).setAttribute('aria-hidden', 'true');
      pop.appendChild(more);
    }
    pop.appendChild(el('p', 'wov-cw-pop-foot', 'Please gamble responsibly.'));

    document.body.appendChild(pop);
    popOwner = btn;
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-controls', id);
    placePop(btn);
    x.focus();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.wov-cw-info') : null;
    if (b) { e.preventDefault(); openPop(b); return; }
    if (pop && !pop.contains(e.target)) closePop(false);
  });
  document.addEventListener('keydown', function (e) {
    if (pop && (e.key === 'Escape' || e.keyCode === 27)) closePop(true);
  });
  window.addEventListener('resize', function () { if (popOwner) placePop(popOwner); });

  /* ---------- enhance the rows ---------- */

  function enhanceAdvert(li) {
    var play = li.querySelector('a.endorsed-button');
    var img = li.querySelector('.endorsed-imagelink-image');
    var head = li.querySelector('.endorsed-bonus-heading');
    if (!play) return;
    var name = clean(img && img.getAttribute('alt')) || 'Casino';
    var review = reviewFromClick(play.getAttribute('href'));
    var actions = el('span', 'wov-cw-actions');
    play.parentNode.insertBefore(actions, play);
    if (review) actions.appendChild(reviewButton(review, name));
    actions.appendChild(play);
    if (head) {
      head.appendChild(infoButton({ name: name, bonus: clean(head.textContent), wager: '', review: review }));
    }
  }

  function enhanceBonusRow(tr) {
    var logo = tr.querySelector('td.casino-logo a');
    var img = tr.querySelector('td.casino-logo img');
    var play = tr.querySelector('.bt-content a.button');
    var pct = tr.querySelector('p.percent');
    var bd = tr.querySelector('p.bd');
    if (!play) return;
    var name = clean(img && img.getAttribute('alt')) || 'Casino';
    var review = reviewFromReview(logo && logo.getAttribute('href'));
    var bt = play.parentNode;
    bt.classList.add('wov-cw-actions');
    if (review) bt.insertBefore(reviewButton(review, name), play);
    if (pct) {
      /* the bonus text sits inside a link, so the (i) button goes right after that link */
      var cell = pct.closest('td');
      var wrap = el('div', 'wov-cw-bonus');
      var link = pct.parentNode.tagName === 'A' ? pct.parentNode : pct;
      cell.insertBefore(wrap, link);
      wrap.appendChild(link);
      wrap.appendChild(infoButton({ name: name, bonus: clean(pct.textContent), wager: wagering(bd && bd.textContent), review: review }));
    }
  }

  function enhance(box) {
    var items = box.querySelectorAll('.endorsed-item:not([data-wov-cw]), .game-bonus-box tr:not([data-wov-cw])');
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      it.setAttribute('data-wov-cw', '1');
      try {
        if (it.tagName === 'TR') enhanceBonusRow(it); else enhanceAdvert(it);
      } catch (err) { /* never break the widget */ }
    }
  }

  function init() {
    var boxes = document.querySelectorAll('.wov-cw');
    for (var i = 0; i < boxes.length; i++) {
      (function (box) {
        enhance(box);
        if (window.MutationObserver) {
          new MutationObserver(function () { enhance(box); }).observe(box, { childList: true, subtree: true });
        }
      })(boxes[i]);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
