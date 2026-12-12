(() => {
  const tokenInput = document.querySelector('#admin-token');
  const form = document.querySelector('#message-form');
  const feedback = document.querySelector('#feedback');
  const result = document.querySelector('#result');
  const link = document.querySelector('#message-link');
  const canvas = document.querySelector('#qr-canvas');
  const expiry = document.querySelector('#expiry');
  let createdMessageId = null;

  const authHeaders = () => ({ Authorization: `Bearer ${tokenInput.value.trim()}` });
  const setFeedback = (message, error = false) => {
    feedback.textContent = message;
    feedback.classList.toggle('error', error);
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    result.hidden = true;
    const file = form.elements.video.files[0];
    if (!file || file.size > 50 * 1024 * 1024) {
      setFeedback('Selecione um vídeo de até 50 MB.', true);
      return;
    }
    if (!tokenInput.value.trim()) {
      setFeedback('Informe a chave administrativa.', true);
      tokenInput.focus();
      return;
    }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    setFeedback('Enviando o vídeo e preparando o QR Code…');
    try {
      const response = await fetch('/api/admin/messages', { method: 'POST', headers: authHeaders(), body: new FormData(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível criar a mensagem.');
      if (!window.QRCode) throw new Error('O gerador de QR Code não carregou. Recarregue a página e tente novamente.');
      createdMessageId = data.id;
      link.href = data.url;
      link.textContent = data.url;
      await QRCode.toCanvas(canvas, data.url, { width: 280, margin: 2, errorCorrectionLevel: 'H', color: { dark: '#2d1219', light: '#ffffff' } });
      expiry.textContent = `Disponível até ${new Date(data.expiresAt).toLocaleString('pt-BR')}.`;
      result.hidden = false;
      setFeedback('Mensagem criada. Imprima o QR Code e associe-o somente à cesta correta.');
      form.reset();
    } catch (error) {
      setFeedback(error.message || 'Falha ao criar a mensagem.', true);
    } finally {
      button.disabled = false;
    }
  });

  document.querySelector('#copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.href);
      setFeedback('Link privado copiado.');
    } catch {
      setFeedback('Não foi possível copiar automaticamente. Selecione o link acima.', true);
    }
  });

  document.querySelector('#download-qr').addEventListener('click', () => {
    const anchor = document.createElement('a');
    anchor.download = 'mannas-mensagem-qr.png';
    anchor.href = canvas.toDataURL('image/png');
    anchor.click();
  });

  document.querySelector('#revoke-message').addEventListener('click', async () => {
    if (!createdMessageId || !window.confirm('Revogar o link e apagar permanentemente este vídeo?')) return;
    try {
      const response = await fetch(`/api/admin/messages/${createdMessageId}`, { method: 'DELETE', headers: authHeaders() });
      const data = await response.json();
      if (!response.ok || !data.removed) throw new Error(data.error || 'Não foi possível revogar a mensagem.');
      createdMessageId = null;
      result.hidden = true;
      setFeedback('Mensagem revogada e vídeo apagado.');
    } catch (error) {
      setFeedback(error.message || 'Falha ao revogar a mensagem.', true);
    }
  });

  document.querySelector('#cleanup').addEventListener('click', async () => {
    if (!tokenInput.value.trim()) {
      setFeedback('Informe a chave administrativa.', true);
      tokenInput.focus();
      return;
    }
    const button = document.querySelector('#cleanup');
    button.disabled = true;
    try {
      const response = await fetch('/api/admin/cleanup', { method: 'POST', headers: authHeaders() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Falha na limpeza.');
      setFeedback(`${data.removed} mensagem(ns) expirada(s) removida(s).`);
    } catch (error) {
      setFeedback(error.message || 'Falha na limpeza.', true);
    } finally {
      button.disabled = false;
    }
  });
})();
