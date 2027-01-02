(() => {
  const $ = (id) => document.getElementById(id);
  // Mark the current real page in the navigation.
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-page-link]').forEach(link => {
    if (link.getAttribute('href') === current) link.setAttribute('aria-current', 'page');
  });

  const say = $('say');
  const lines = [
    'BROOOOOOO!', 'Hey, that tickles!', 'Protect your queen!',
    'Pie? PIE?! That was my cousin!', 'SSSSSSSSSSS!'
  ];
  let pokeCount = 0;
  if ($('king')) $('king').addEventListener('click', () => {
    say.textContent = lines[pokeCount++ % lines.length];
    if (pokeCount % 10 === 0) rain('You woke the Pumpkin God!');
  });

  function rain(message) {
    if (say) say.textContent = message;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 28; i++) {
      const piece = document.createElement('i');
      piece.className = 'pk fall';
      piece.style.left = Math.random() * 95 + 'vw';
      piece.style.fontSize = (20 + Math.random() * 30) + 'px';
      piece.style.animationDelay = Math.random() + 's';
      document.body.append(piece);
      setTimeout(() => piece.remove(), 4300);
    }
  }
  window.pumpkinRain = rain;

  // PB rank ladder and local score memory.
  const ranks = [
    ['Pumpkin',20],['Pumpkin Pawn',100],['Pumpkin General',300],['Pumpkin Knight',500],
    ['Pumpkin Bishop',1000],['Pumpkin Sergeant',1500],['Pumpkin Rook',1600],
    ['Pumpkin King',4000],['Pumpkin Reaper',8000],['Pumpkin Warlord',12000],
    ['Pumpkin Commander',20000],['Pumpkin Emperor',50000],['Pumpkin Legend',100000],['Pumpkin God',250000]
  ];
  if ($('ladder') && $('score')) {
    $('ladder').innerHTML = ranks.map(([name, points]) =>
      `<li><span>${name}</span><b>${points.toLocaleString('en-US')} PB</b></li>`
    ).join('');
    let saved = '';
    try { saved = localStorage.getItem('pumpkinBrosScore') || ''; } catch (_) {}
    if (saved !== '') $('score').value = saved;
    const updateRank = () => {
      const raw = $('score').value.trim();
      const s = Math.max(0, Math.floor(Number(raw) || 0));
      if (raw === '') {
        $('result').textContent = 'Your crown awaits.';
        $('bar').value = 0;
        [...$('ladder').children].forEach(li => li.classList.remove('me'));
        return;
      }
      const index = ranks.findLastIndex(([, points]) => s >= points);
      const next = ranks[index + 1];
      const base = index < 0 ? 0 : ranks[index][1];
      [...$('ladder').children].forEach((li, i) => li.classList.toggle('me', i === index));
      $('result').textContent = index < 0
        ? `You’re a seedling. ${Math.max(0, ranks[0][1] - s)} more for ${ranks[0][0]}.`
        : next ? `You are a ${ranks[index][0]}! ${(next[1] - s).toLocaleString('en-US')} more for ${next[0]}.`
               : 'You are a Pumpkin God! The top of the patch!';
      $('bar').max = next ? next[1] - base : 1;
      $('bar').value = next ? Math.min(next[1] - base, Math.max(0, s - base)) : 1;
      try { localStorage.setItem('pumpkinBrosScore', raw); } catch (_) {}
    };
    $('score').addEventListener('input', updateRank);
    updateRank();
  }

  // Score calculator.
  if ($('c1') && $('c2') && $('c3')) {
    const updateTotal = () => {
      const total = Number($('c1').value) + Number($('c2').value) + Number($('c3').value);
      $('total').innerHTML = `<b>Total: ${total.toLocaleString('en-US')} PB Score</b>`;
    };
    ['c1','c2','c3'].forEach(id => $(id).addEventListener('change', updateTotal));
    updateTotal();
  }

  // A six is intentionally rare (5%), as described on the original page.
  if ($('roll')) $('roll').addEventListener('click', () => {
    const value = Math.random() < 0.05 ? 6 : 1 + Math.floor(Math.random() * 5);
    $('die').textContent = ['','⚀','⚁','⚂','⚃','⚄','⚅'][value];
    $('rolled').textContent = value === 6
      ? 'A SIX! You found the rare discount. Contact DryMajorGem to claim it.'
      : `You rolled ${value}. No rare discount this time — roll again!`;
  });

  // Decode the original Morse-code scroll.
  if ($('decode')) $('decode').addEventListener('click', () => {
    $('decoded').textContent = 'WE ARE THE BEST PUMPKIN BROS IN THE WORLD!';
    $('decode').textContent = 'Scroll decoded!';
  });

  // Awaken the supplied Pumpkin God artwork.
  if ($('awaken')) $('awaken').addEventListener('click', () => {
    const button = $('awaken');
    button.disabled = true;
    button.textContent = 'The Pumpkin God is awakening…';
    $('godtext').textContent = 'The ground is shaking…';
    $('doom').classList.add('shake');
    rain('THE PUMPKIN GOD AWAKENS!');
    setTimeout(() => {
      $('god').hidden = false;
      $('godtext').textContent = 'PUMPKIN GOD AWAKENED';
      button.textContent = 'Pumpkin God awakened';
      $('doom').classList.remove('shake');
    }, 1800);
  });

  // Shop requests are prepared locally; the site has no payment or team-admin backend.
  if ($('shopRequestMessage')) {
    document.querySelectorAll('[data-shop-item]').forEach(button => {
      button.addEventListener('click', () => {
        const username = $('shopUsername').value.trim() || '[your Lichess username]';
        const item = button.dataset.shopItem;
        const cost = button.dataset.shopCost;
        $('shopRequestMessage').value =
          `Hi @Drymajorgem! I would like to request: ${item} (${cost}). My Lichess username is ${username}. Please confirm the PB Score balance and arrange this request. Thank you!`;
        $('shopStatus').textContent = 'Request prepared. Copy it, then send it to @Drymajorgem on Lichess.';
        try { localStorage.setItem('pumpkinBrosLastShopRequest', $('shopRequestMessage').value); } catch (_) {}
        $('shopRequestMessage').focus();
      });
    });
    let oldRequest = '';
    try { oldRequest = localStorage.getItem('pumpkinBrosLastShopRequest') || ''; } catch (_) {}
    if (oldRequest) $('shopRequestMessage').value = oldRequest;
    $('copyShopRequest').addEventListener('click', async () => {
      const text = $('shopRequestMessage').value.trim();
      if (!text) { $('shopStatus').textContent = 'Choose a shop item first.'; return; }
      try {
        if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
        else {
          $('shopRequestMessage').select();
          const copied = document.execCommand('copy');
          if (!copied) throw new Error('Copy unavailable');
        }
        $('shopStatus').textContent = 'Request copied. Open @Drymajorgem on Lichess and paste it into a message.';
      } catch (_) {
        $('shopRequestMessage').select();
        $('shopStatus').textContent = 'Message selected. Press Ctrl+C to copy, then send it to @Drymajorgem.';
      }
    });
  }

  // Small keyboard Easter eggs retained from the original page.
  let typed = '';
  window.addEventListener('keydown', e => {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    typed = (typed + e.key.toLowerCase()).slice(-5);
    if (typed.endsWith('bro')) rain('BROOOOOOOOOOSSSSSSS!');
    if (typed.endsWith('pie')) rain('Who said PIE?! Everybody run!');
    if (typed.endsWith('horse')) document.body.style.rotate = document.body.style.rotate ? '' : '2deg';
  });
  const footer = document.querySelector('footer');
  if (footer) footer.addEventListener('dblclick', () => rain('Pumpkin storm!'));
  const title = document.querySelector('h1');
  if (title) title.addEventListener('click', () => {
    const king = $('king');
    if (king) king.style.rotate = king.style.rotate ? '' : '180deg';
  });
})();
