(() => {
  const start = document.querySelector('.pressStart');
  const hint = start.querySelector('small');
  const title = document.querySelector('.titleArena h1');
  const volume = document.getElementById('musicVol');
  const intro = new Audio('audio/logiboy-intro.mp3');
  intro.preload = 'auto';
  let heard = false;
  let enterAfterIntro = false;
  let leaving = false;

  function updateVolume() {
    const level = (Number(volume.value) / 100) ** 1.5;
    intro.volume = level;
    intro.muted = level === 0;
  }

  function openMenu() {
    if (leaving) return;
    leaving = true;
    intro.pause();
    location.assign(start.href);
  }

  function playIntro() {
    return intro.play();
  }

  function unlockFromTitle(event) {
    if (event.target.closest('a, button, input, dialog') || heard || intro.ended || intro.muted) return;
    playIntro().catch(() => {});
  }
  document.querySelector('.titleArena').addEventListener('click', unlockFromTitle);

  intro.addEventListener('playing', () => {
    if (heard) return;
    heard = true;
    if (!enterAfterIntro) hint.textContent = '메뉴 열기';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      title.animate([{ transform: 'scale(.93)' }, { transform: 'scale(1)' }], 300);
    }
  });

  start.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (heard || enterAfterIntro || Number(volume.value) === 0) return openMenu();
    enterAfterIntro = true;
    hint.textContent = '건너뛰기';
    playIntro().catch(openMenu);
  });
  intro.addEventListener('ended', () => {
    if (enterAfterIntro) openMenu();
    else hint.textContent = '메뉴 열기';
  });
  intro.addEventListener('error', () => {
    if (enterAfterIntro) openMenu();
    else hint.textContent = '메뉴 열기';
  });
  volume.addEventListener('input', updateVolume);
  window.addEventListener('pagehide', () => intro.pause());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) intro.pause();
    else if (heard && !intro.ended && !leaving) playIntro().catch(() => {});
  });

  updateVolume();
  if (Number(volume.value) > 0) {
    hint.textContent = '터치하면 음악 시작';
    playIntro().then(() => {
      heard = true;
      if (!enterAfterIntro) hint.textContent = '메뉴 열기';
    }).catch(() => {
      if (!heard && !enterAfterIntro) hint.textContent = '터치하면 음악 시작';
    });
  }
})();
