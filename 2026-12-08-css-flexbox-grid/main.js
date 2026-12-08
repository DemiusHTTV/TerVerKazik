for (const demo of document.querySelectorAll('.demo')) {
  const states = [...demo.querySelectorAll('.state')];
  const buttons = [...demo.querySelectorAll('button[data-state]')];
  let current = 0;

  function showState(index) {
    current = index;
    states.forEach((state, position) => {
      state.hidden = position !== index;
    });
    buttons.forEach((button) => {
      if (button.dataset.state !== 'next') {
        button.setAttribute('aria-pressed', Number(button.dataset.state) === index);
      }
    });
  }

  buttons.forEach((button) => {
    if (button.dataset.state === 'next') {
      button.removeAttribute('aria-pressed');
    }
    button.addEventListener('keydown', (event) => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    });
    button.addEventListener('click', () => {
      const index = button.dataset.state === 'next'
        ? Math.min(current + 1, states.length - 1)
        : Number(button.dataset.state);
      showState(index);
    });
  });
  showState(0);
}

Reveal.initialize({
  width: 1280,
  height: 720,
  margin: 0.045,
  hash: true,
  controls: true,
  slideNumber: 'c/t',
  transition: 'none',
  pdfMaxPagesPerSlide: 1,
  plugins: [RevealNotes]
});
