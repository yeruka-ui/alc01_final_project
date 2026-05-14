/* ================================================================
   APP.JS — Bootstrap: loading screen → first scene → next zone flow
================================================================ */

'use strict';

document.getElementById('start-btn').addEventListener('click', () => {
  const loading = document.getElementById('loading-screen');
  loading.classList.add('out');

  setTimeout(() => {
    loading.style.display = 'none';
    dom.gameUI.classList.remove('hidden');

    /* Attach keyboard/click input handling */
    Engine.attachInput();

    /* Hook up the "next zone" button */
    dom.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      ZoneManager.nextZone();
    });

    /* Start at the dock */
    ZoneManager.goTo('dock');
    Engine.start('dock', () => {
      /* Dock scene ends → show Dive button */
      dom.nextLabel.textContent = 'Dive into the Shallows ↓';
      dom.nextPanel.classList.remove('hidden');
    });
  }, 700);
});
