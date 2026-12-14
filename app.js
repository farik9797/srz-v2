(() => {
  const root = document.documentElement;
  // версия для слабовидящих: пост. СМ РБ №645 (ред. №797 от 23.10.2017); формат панели как на erekshe-analar
  const KEY = 'srz-a11y-v3', DEF = { fs: 100, scheme: 'std', img: 'on' }, FS_MIN = 100, FS_MAX = 200, FS_STEP = 20;
  const btnOn = document.querySelector('[data-a11y]');
  const st = { ...DEF };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  delete st.on; st.fs = +st.fs || 100;
  const apply = () => {
    const on = root.classList.contains('a11y');
    root.dataset.fs = st.fs; root.dataset.scheme = st.scheme; root.dataset.img = st.img;
    root.style.setProperty('--k', on ? st.fs / 100 : 1);
    try { localStorage.setItem(KEY, JSON.stringify({ ...st, on })); } catch (e) {}
    btnOn.setAttribute('aria-pressed', on);
    document.querySelector('[data-fs-val]').textContent = st.fs + '%';
    document.querySelector('[data-fs="-1"]').disabled = st.fs <= FS_MIN;
    document.querySelector('[data-fs="1"]').disabled = st.fs >= FS_MAX;
    document.querySelectorAll('[data-scheme]').forEach(b => b !== root && b.setAttribute('aria-pressed', b.dataset.scheme === st.scheme));
    document.querySelector('button[data-img]').setAttribute('aria-pressed', st.img === 'off');
  };
  btnOn.addEventListener('click', () => {
    if (root.classList.toggle('a11y')) document.querySelector('[data-fs="1"]').focus();
    apply();
  });
  document.querySelector('[data-a11y-off]').addEventListener('click', () => { root.classList.remove('a11y'); Object.assign(st, DEF); apply(); btnOn.focus(); });
  document.querySelectorAll('[data-fs]:not(html)').forEach(b => b.addEventListener('click', () => {
    st.fs = Math.min(FS_MAX, Math.max(FS_MIN, st.fs + FS_STEP * b.dataset.fs)); apply();
  }));
  document.querySelectorAll('button[data-scheme]').forEach(b => b.addEventListener('click', () => { st.scheme = b.dataset.scheme; apply(); }));
  document.querySelector('button[data-img]').addEventListener('click', () => { st.img = st.img === 'off' ? 'on' : 'off'; apply(); });
  apply();

  const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
    burger.querySelector('iconify-icon').setAttribute('icon', open ? 'tabler:x' : 'tabler:menu-2');
  });
  menu.addEventListener('click', e => { if (e.target.closest('ul a')) burger.click(); });

  // проявление блоков при прокрутке; соседи в одном ряду идут с шагом 70 мс
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.split__pic, .split__text, .wrap > h2, .sec__head, .adv li, .prod li, .repair, .steps li, .caps figure, .news, .info li, .contacts > *, .cards > li, .detail > *, .vac li, .dept li').forEach(el => {
      const sib = [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--d', Math.min(sib, 5) * 0.07 + 's');
      el.classList.add('rv'); io.observe(el);
    });
  }

  // верхняя строка + шапка + баннер + направления = высота окна: высоты зависят от ширины и шрифта
  const sized = { '--dirs-h': document.getElementById('napravleniya'), '--top-h': document.querySelector('.topbar'), '--head-h': document.querySelector('.head') };
  const ro = new ResizeObserver(() => Object.entries(sized).forEach(([k, el]) => el && root.style.setProperty(k, el.offsetHeight + 'px')));
  Object.values(sized).forEach(el => el && ro.observe(el));

  // слайдер листается сам без остановки; время слайда одно для таймера и заполнения шестерёнки
  const slides = [...document.querySelectorAll('.hero__slides img')];
  const dots = [...document.querySelectorAll('.hero__dots button')];
  if (slides.length > 1) {
    const DUR = 6000;
    document.querySelector('.hero').style.setProperty('--slide', DUR + 'ms');
    let i = 0, timer;
    const go = (n) => {
      n = (n + slides.length) % slides.length;
      if (n === i) return;
      slides.forEach(s => s.classList.remove('was-on'));
      slides[i].classList.replace('is-on', 'was-on'); dots[i].removeAttribute('aria-current');
      i = n;
      slides[i].classList.add('is-on'); dots[i].setAttribute('aria-current', 'true');
      clearTimeout(timer); timer = setTimeout(() => go(i + 1), DUR);
    };
    dots.forEach((d, n) => d.addEventListener('click', () => go(n)));
    document.querySelector('.hero__next').addEventListener('click', () => go(i + 1));
    timer = setTimeout(() => go(1), DUR);
  }

  // попапы: ссылка с data-dialog открывает окно, без скрипта ведёт на форму в «Контактах»
  const dlgs = { call: document.getElementById('dlg-call'), request: document.getElementById('dlg-request'), photo: document.getElementById('dlg-photo') };
  const reset = (dlg) => dlg.querySelectorAll('form').forEach(f => { f.hidden = false; f.reset(); f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); f.nextElementSibling?.classList.contains('form__done') && (f.nextElementSibling.hidden = true); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-dialog]');
    if (!t) return;
    const dlg = dlgs[t.dataset.dialog];
    if (!dlg || typeof dlg.showModal !== 'function') return;
    e.preventDefault();
    if (t.dataset.dialog === 'photo') {
      const img = t.querySelector('img');
      const fig = dlg.querySelector('figure');
      const big = fig.querySelector('img') || fig.insertBefore(document.createElement('img'), fig.firstChild);
      big.src = t.getAttribute('href');
      big.alt = img ? img.alt : '';
      dlg.querySelector('figcaption').textContent = t.dataset.caption || '';
    } else {
      reset(dlg);
      const subj = dlg.querySelector('[name="subject"]');
      if (subj) subj.value = t.dataset.subject || '';
    }
    dlg.showModal();
  });
  Object.values(dlgs).forEach(dlg => dlg && dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); }));

  // формы: проверка полей и экран «отправлено». Отправку на почту отделов подключим в WordPress
  document.querySelectorAll('form.form').forEach(f => {
    f.noValidate = true;
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (f.website && f.website.value) return; // ловушка для ботов
      let first = null;
      f.querySelectorAll('input, textarea').forEach(x => {
        if (x.type === 'hidden' || x.name === 'website') return;
        const bad = !x.checkValidity();
        x.toggleAttribute('aria-invalid', bad);
        if (bad && !first) first = x;
      });
      if (first) { first.focus(); return; }
      f.hidden = true;
      const done = f.nextElementSibling;
      done.hidden = false; done.focus();
    });
    f.addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid') && e.target.checkValidity()) e.target.removeAttribute('aria-invalid'); });
  });

  // вкладки: без скрипта разделы идут подряд
  document.querySelectorAll('[data-tabs]').forEach(box => {
    const tabs = [...box.querySelectorAll('[role="tab"]')], panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    box.classList.add('is-tabs');
    const sel = (n, focus) => tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', k === n); t.tabIndex = k === n ? 0 : -1; panels[k].hidden = k !== n;
      if (k === n && focus) t.focus();
    });
    tabs.forEach((t, n) => {
      t.addEventListener('click', () => sel(n));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); sel((n + d + tabs.length) % tabs.length, true); }
        if (e.key === 'Home') { e.preventDefault(); sel(0, true); }
        if (e.key === 'End') { e.preventDefault(); sel(tabs.length - 1, true); }
      });
    });
    sel(0);
  });
})();
