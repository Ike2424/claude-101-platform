// Botón "Copiar" en cada plantilla.
document.querySelectorAll('.prompt-box, .p pre').forEach(function (box) {
  var text = box.innerText.trim();
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn-ghost btn-sm';
  b.textContent = 'Copiar';
  b.addEventListener('click', function () {
    navigator.clipboard.writeText(text).then(function () {
      b.textContent = 'Copiado ✓';
      if (window.track) window.track('prompt_copiado');
    }, function () { b.textContent = 'Selecciona y copia'; });
  });
  box.insertAdjacentElement('afterend', b);
});
