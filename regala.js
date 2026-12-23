// Página "Regala bienestar": orden de certificado de regalo SIN pago en línea.
// Envía la orden al web app de Google Apps Script (cuenta de Keila) y muestra las instrucciones de ATH Móvil.

// ===================== CONFIGURACIÓN =====================
// URL del web app (Deploy > New deployment > Web app). Mientras diga APPS_SCRIPT_URL, la página
// funciona en MODO DEMO: no envía nada y muestra un código de ejemplo.
var APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx_v_xk-BTmCAf3gv1wJpDJtckZkU3Po9YrvyvyhEvaRmkbe661jQ5Lv51ZLsZZe4MrnA/exec';
var ATH_NUMERO = '939-239-2722';      // POR CONFIRMAR: número de ATH Móvil de Keila (igual que en Code.gs)
var VIGENCIA_MESES = 12;            // DECISIÓN PENDIENTE (12 o 60). Mismo valor en Code.gs y generar_certificado.py
var SERVICIOS = [                   // Mismo catálogo que Code.gs (el precio que vale es el del servidor)
  { id: 'facial-esencial', nombre: 'Facial Esencial', dur: '60 min', precio: 60, regular: 70, para: 'Para mantener la piel limpia, fresca e hidratada, o si es su primer facial.', desc: 'Limpieza, exfoliación escogida para su piel, mascarilla e hidratación.' },
  { id: 'limpieza-facial-profunda', nombre: 'Limpieza Facial Profunda', dur: '60 min', precio: 70, regular: 80, para: 'Para poros tapados, puntos negros y piel que se siente cargada.', desc: 'Limpieza, exfoliación, mascarilla e hidratación, con extracciones según la evaluación. Vapor y altafrecuencia cuando la piel lo necesite.' },
  { id: 'limpieza-profunda-espalda', nombre: 'Limpieza Profunda de Espalda', dur: '60 min', precio: 70, regular: 80, para: 'Para esa área que uno no alcanza a cuidar solo.', desc: 'Limpieza, exfoliación y vapor, con extracciones cuando procedan, mascarilla e hidratación.' },
  { id: 'ritual-corporal', nombre: 'Ritual Corporal', dur: '90 min', precio: 85, regular: 95, para: 'Para la piel reseca, o para dedicarse un rato completo.', desc: 'Exfoliación superficial de cuerpo completo, retiro cuidadoso del producto e hidratación.' },
  { id: 'rostro-y-espalda', nombre: 'Paquete Rostro + Espalda', dur: '2 horas', precio: 120, regular: 140, para: 'El cuidado completo en una sola visita.', desc: 'Facial Esencial y Limpieza Profunda de Espalda en la misma visita.' },
  { id: 'cuidado-compartido', nombre: 'Cuidado Compartido (2 personas)', dur: '2 horas', precio: 110, regular: 130, para: 'Para regalarle a dos personas que viven juntas.', desc: 'Dos Faciales Esenciales, uno después del otro, en la misma casa. Con su mamá, su pareja o su mejor amiga.' }
];
// =========================================================

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var forma = $('forma'), inicio = Date.now();
  var ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  function textoVigencia() {
    return VIGENCIA_MESES % 12 === 0
      ? (VIGENCIA_MESES / 12 === 1 ? '12 meses' : (VIGENCIA_MESES / 12) + ' años')
      : VIGENCIA_MESES + ' meses';
  }
  function fechaVence() {
    var f = new Date(); f.setMonth(f.getMonth() + VIGENCIA_MESES);
    return f.toLocaleDateString('es-PR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  $('c-vence').textContent = 'El certificado vence ' + textoVigencia() +
    ' después de emitido. La fecha de vencimiento va impresa en el certificado.';

  // Tarjetas de servicios
  $('servicios').innerHTML = SERVICIOS.map(function (s) {
    return '<label class="r-serv"><input type="radio" name="servicio" value="' + s.id + '" required>' +
      '<span class="r-serv-t"><span class="dur">' + s.dur + '</span><span class="r-nombre">' + s.nombre + '</span>' +
      '<span class="r-precio"><b>$' + s.precio + '</b> <s aria-label="Precio regular ' + s.regular + ' dólares">$' + s.regular + '</s></span>' +
      '<span class="r-para">' + s.para + '</span><span class="r-desc">' + s.desc + '</span>' +
      '<span class="r-incl">Incluye el traslado</span></span></label>';
  }).join('');

  // Si llegan con ?servicio=facial-esencial, lo dejamos marcado.
  var pre = new URLSearchParams(location.search).get('servicio');
  if (pre) { var r = forma.querySelector('input[name=servicio][value="' + pre + '"]'); if (r) r.checked = true; }

  function servicioActual() {
    var r = forma.querySelector('input[name=servicio]:checked');
    return r ? SERVICIOS.filter(function (s) { return s.id === r.value; })[0] : null;
  }
  function pintarTotal() {
    var s = servicioActual();
    $('total').innerHTML = s ? 'Total: <b>$' + s.precio + '</b> · ' + s.nombre : 'Escoge un servicio.';
  }
  forma.addEventListener('change', pintarTotal); pintarTotal();

  function codigoNuevo() {
    var a = new Uint32Array(5), c = 'KV-';
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < 5; i++) c += ALFABETO.charAt(a[i] % ALFABETO.length);
    return c;
  }

  function validar(d) {
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!d.servicio) return ['servicios', 'Escoge el servicio que quieres regalar.'];
    if (d.comprador_nombre.length < 2) return ['comprador_nombre', 'Escribe tu nombre.'];
    if (!re.test(d.comprador_email)) return ['comprador_email', 'Revisa tu email.'];
    if (d.comprador_telefono.replace(/\D/g, '').length < 10) return ['comprador_telefono', 'Escribe tu teléfono con el área (10 dígitos).'];
    if (d.recipiente_nombre.length < 2) return ['recipiente_nombre', 'Escribe el nombre de la persona que recibe el regalo.'];
    if (d.entregar_a === 'recipiente' && !re.test(d.recipiente_email)) return ['recipiente_email', 'Para enviárselo directo, escribe su email.'];
    if (d.recipiente_email && !re.test(d.recipiente_email)) return ['recipiente_email', 'Revisa el email de la persona que recibe el regalo.'];
    return null;
  }

  // Envío: text/plain evita el "preflight" de CORS que Apps Script no contesta.
  // Si el navegador no deja leer la respuesta, se reenvía en modo no-cors con el mismo código
  // (el servidor reconoce la orden repetida y no la duplica).
  function enviar(d) {
    var op = { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) };
    return fetch(APPS_SCRIPT_URL, op).then(function (r) { return r.json(); }).catch(function () {
      op.mode = 'no-cors';
      return fetch(APPS_SCRIPT_URL, op).then(function () { return { ok: true, codigo: d.codigo_propuesto, respaldo: true }; });
    });
  }

  forma.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = new FormData(forma), d = {};
    ['servicio', 'comprador_nombre', 'comprador_email', 'comprador_telefono', 'recipiente_nombre',
      'recipiente_email', 'mensaje', 'entregar_a', 'idioma', 'sitio_web'].forEach(function (k) { d[k] = String(f.get(k) || '').trim(); });
    if (d.idioma !== 'en') d.idioma = 'es';
    var mal = validar(d);
    if (mal) {
      $('error').textContent = mal[1];
      var campo = forma.querySelector('[name="' + mal[0] + '"]') || $(mal[0]);
      if (campo && campo.focus) campo.focus(); else if (campo) campo.scrollIntoView({ block: 'center' });
      return;
    }
    $('error').textContent = '';
    d.codigo_propuesto = forma.dataset.codigo || (forma.dataset.codigo = codigoNuevo());
    d.t = Date.now() - inicio;
    var boton = $('boton'); boton.disabled = true; boton.textContent = 'Enviando...';

    var demo = APPS_SCRIPT_URL.indexOf('https://') !== 0;
    var p = demo ? Promise.resolve({ ok: true, codigo: d.codigo_propuesto, demo: true }) : enviar(d);
    p.then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.error) || 'No pudimos enviar tu orden.');
      var s = servicioActual();
      var precio = r.precio || s.precio;
      $('l-codigo').textContent = $('l-codigo2').textContent = r.codigo;
      $('l-monto').textContent = '$' + precio;
      $('l-ath').textContent = r.ath || ATH_NUMERO;
      $('l-servicio').textContent = r.servicio || s.nombre;
      $('l-vence').textContent = 'Si pagas hoy, el certificado vence el ' + fechaVence() + '.';
      forma.hidden = true; $('listo').hidden = false; $('listo').focus();
      $('listo').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function (e) {
      $('error').textContent = e.message + ' Intenta otra vez, o escríbele a Keila al 939-239-2722.';
    }).then(function () { boton.disabled = false; boton.textContent = 'Enviar mi orden'; });
  });

  $('otro').addEventListener('click', function () {
    forma.reset(); delete forma.dataset.codigo; inicio = Date.now(); pintarTotal();
    $('listo').hidden = true; forma.hidden = false;
  });
})();
