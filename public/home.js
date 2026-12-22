// Formularios de la portada y de /abogados.
(function () {
  function ga(name, params) { if (window.gtag) window.gtag('event', name, params || {}); }
  function own(name, meta) { if (window.track) window.track(name, meta); }

  function wire(id, url, build, done, onOk) {
    var form = document.getElementById(id);
    if (!form) return;
    var msg = form.querySelector('.msg');
    var btn = form.querySelector('button');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      btn.disabled = true;
      msg.textContent = 'Enviando…';
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(build(form)) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          btn.disabled = false;
          if (!res.ok) { msg.textContent = res.j.error || 'No se pudo enviar. Prueba desde la página de contacto.'; return; }
          form.reset();
          msg.textContent = done;
          onOk();
        })
        .catch(function () { btn.disabled = false; msg.textContent = 'Error de red. Inténtalo de nuevo.'; });
    });
  }

  wire('freeForm', '/api/auth/free', function (f) {
    return { email: f.email.value.trim(), privacy: f.privacy.checked, marketing: f.marketing.checked };
  }, '✓ Revisa tu email: te hemos enviado el enlace para entrar al curso (caduca en 20 minutos).', function () {
    ga('sign_up', { method: 'curso_gratis' });
    own('curso_gratis_alta');
  });

  wire('teamForm', '/api/contact', function (f) {
    return { name: f.elements.nombre.value.trim(), email: f.email.value.trim(), message: f.message.value.trim(), topic: 'formacion' };
  }, '✓ Recibido. Te respondo al email que has puesto.', function () {
    ga('generate_lead', { source: 'formacion_equipos' });
    own('formacion_contacto');
  });
})();
