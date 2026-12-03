/* Proteção contra enquadramento (clickjacking). O GitHub Pages não permite cabeçalhos HTTP próprios
   (X-Frame-Options / frame-ancestors), então a página começa oculta (estilo no <head>) e só aparece
   quando não está dentro de um frame de outro site. Se estiver, tenta sair do frame e continua oculta. */
(function () {
  var dentroDeFrame;
  try { dentroDeFrame = window.top !== window.self; } catch (e) { dentroDeFrame = true; }
  if (!dentroDeFrame) { document.documentElement.setAttribute('data-sem-frame', '1'); return; }
  try { window.top.location = window.self.location.href; } catch (e) { /* bloqueado pelo navegador: a página segue oculta */ }
})();
