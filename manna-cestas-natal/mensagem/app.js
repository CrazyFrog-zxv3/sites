(() => {
  const token = location.pathname.match(/^\/mensagem\/([a-f0-9]{64})\/?$/)?.[1];
  const openButton = document.querySelector('#open-message');
  const intro = document.querySelector('#intro');
  const content = document.querySelector('#message-content');
  const video = document.querySelector('#gift-video');
  const title = document.querySelector('#recipient-title');
  const note = document.querySelector('#personal-note');
  const status = document.querySelector('#status');

  if (!token) {
    status.textContent = 'Este link não é válido.';
    openButton.disabled = true;
    return;
  }

  openButton.addEventListener('click', async () => {
    openButton.disabled = true;
    status.textContent = 'Preparando sua mensagem…';
    try {
      const response = await fetch(`/api/messages/${token}`, { cache: 'no-store', credentials: 'same-origin' });
      if (!response.ok) throw new Error('Esta mensagem expirou ou não está mais disponível.');
      const data = await response.json();
      title.textContent = `Para ${data.displayName}`;
      if (data.note) {
        note.textContent = data.note;
        note.hidden = false;
      }
      video.src = data.videoUrl;
      intro.hidden = true;
      content.hidden = false;
      status.textContent = '';
      content.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    } catch (error) {
      status.textContent = error.message || 'Não foi possível abrir a mensagem.';
      openButton.disabled = false;
    }
  });
})();
