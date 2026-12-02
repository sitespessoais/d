(function () {
  var isSafariIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  if (isSafariIOS) {
    document.documentElement.classList.add('safari-ios');
  }

  function preventSelect(e) {
    e.preventDefault();
  }
  document.addEventListener('selectstart', preventSelect);
  document.addEventListener('dragstart', preventSelect);
  document.addEventListener('contextmenu', preventSelect);

  var letter = document.querySelector('.letter-image');
  var scene = document.querySelector('.letter-scene');
  var modal = document.getElementById('letter-modal');
  var modalLetter = modal ? modal.querySelector('.modal-letter') : null;
  var modalCloseBtn = modal ? modal.querySelector('.modal-close') : null;
  var modalBackdrop = modal ? modal.querySelector('.modal-backdrop') : null;

  if (!letter || !scene) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var isBusy = false;
  var ANIM_ENVELOPE_MS = 650;
  var ANIM_MODAL_OPEN_MS = 700;
  var ANIM_MODAL_CLOSE_MS = 1300;

  function setBusy(durationMs) {
    isBusy = true;
    setTimeout(function () {
      isBusy = false;
    }, durationMs);
  }

  /* ---------- Coracoes subindo ao fechar ---------- */
  var HEART_PATH =
    'M12 21.35s-7-4.53-9.28-8.53C1.02 9.15 2.6 5.6 5.9 5.6c1.9 0 3.2 1 4.1 2.2' +
    'C10.9 6.6 12.2 5.6 14.1 5.6c3.3 0 4.88 3.55 3.18 7.22C19 16.82 12 21.35 12 21.35z';

  function createHeartEl(color) {
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    var path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', HEART_PATH);
    path.setAttribute('fill', color);
    svg.appendChild(path);
    return svg;
  }

  function burstHearts() {
    if (reduceMotion) return;
    // Evita empilhar camadas se a carta for fechada varias vezes seguidas
    var existing = document.querySelector('.hearts-burst');
    if (existing) return;

    var layer = document.createElement('div');
    layer.className = 'hearts-burst';
    document.body.appendChild(layer);

    var total = window.innerWidth < 600 ? 18 : 28;
    var timers = [];

    for (var i = 0; i < total; i++) {
      (function (i) {
        timers.push(setTimeout(function () {
          var size = 14 + Math.random() * 22;
          var drift = (Math.random() - 0.5) * 140;
          var spin = (Math.random() - 0.5) * 60;
          var duration = 2 + Math.random() * 1.4;
          var colors = ['#9D4EDD', '#c77dff', '#e0aaff', '#7b2cbf'];

          var heart = createHeartEl(colors[Math.floor(Math.random() * colors.length)]);
          heart.classList.add('burst-heart');
          heart.setAttribute('width', size.toFixed(0));
          heart.setAttribute('height', size.toFixed(0));

          heart.style.left = (Math.random() * 100) + '%';
          heart.style.setProperty('--drift', drift.toFixed(0) + 'px');
          heart.style.setProperty('--spin', spin.toFixed(0) + 'deg');
          heart.style.animationDuration = duration.toFixed(2) + 's';
          heart.style.webkitFilter = 'drop-shadow(0 0 6px rgba(199, 125, 255, 0.6))';
          heart.style.filter = 'drop-shadow(0 0 6px rgba(199, 125, 255, 0.6))';

          layer.appendChild(heart);
        }, i * 55));
      })(i);
    }

    setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, total * 55 + 4200);
  }

  function openLetter() {
    if (isBusy) return;
    setBusy(ANIM_ENVELOPE_MS);
    letter.classList.add('open');
    scene.classList.add('open');
  }
  function closeLetter() {
    letter.classList.remove('open');
    setTimeout(function () {
      scene.classList.remove('open');
    }, 480);
  }

  function openModal() {
    if (!modal) return;
    if (isBusy) return;
    setBusy(ANIM_MODAL_OPEN_MS);
    modal.classList.remove('is-closing');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    if (!modal) return;
    if (modal.classList.contains('is-closing')) return;
    if (isBusy) return;
    setBusy(ANIM_MODAL_CLOSE_MS);
    modal.classList.add('is-closing');
    burstHearts();

    var onModalAnimEnd = function () {
      if (modalLetter) modalLetter.removeEventListener('animationend', onModalAnimEnd);
      modal.classList.remove('is-open', 'is-closing');
      modal.setAttribute('aria-hidden', 'true');
      setTimeout(function () {
        closeLetter();
      }, 220);
    };

    if (modalLetter) {
      modalLetter.addEventListener('animationend', onModalAnimEnd);
    } else {
      onModalAnimEnd();
    }

    setTimeout(function () {
      if (modalLetter) modalLetter.removeEventListener('animationend', onModalAnimEnd);
      if (modal.classList.contains('is-closing')) {
        modal.classList.remove('is-open', 'is-closing');
        modal.setAttribute('aria-hidden', 'true');
        setTimeout(closeLetter, 220);
      }
    }, 650);
  }

  function onLetterTap() {
    if (isBusy) return;
    if (letter.classList.contains('open')) {
      openModal();
    } else {
      openLetter();
    }
  }

  var lastTouchTime = 0;

  letter.addEventListener('click', function (e) {
    // Toque gera touchstart seguido de click sintetico: evitar disparo duplo
    if (e.pointerType === 'touch' || Date.now() - lastTouchTime < 700) return;
    e.preventDefault();
    onLetterTap();
  });

  letter.addEventListener('touchstart', function (e) {
    lastTouchTime = Date.now();
    if (isBusy) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    e.preventDefault();
    onLetterTap();
  }, { passive: false });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
})();
