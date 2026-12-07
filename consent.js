/*
 * Gogoa · Consentimiento de cookies + Google Consent Mode v2
 * Se carga en el <head>, ANTES de gtag.js y del píxel de Meta.
 *
 * Categorías:
 *   - analitica  → GA4 (analytics_storage) y Microsoft Clarity
 *   - publicidad → Google Ads y píxel de Meta (ad_storage, ad_user_data, ad_personalization)
 *
 * Uso en la página, justo antes de fbq('init', ...):
 *   fbq('consent', GogoaConsent.has('publicidad') ? 'grant' : 'revoke');
 * Cualquier elemento con [data-cookie-settings] reabre el panel.
 */
(function () {
  var KEY = 'gogoa_consent_v1';
  var VIGENCIA_DIAS = 365;
  var CLARITY_ID = 'x2d662lms5';

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };

  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: 'denied', functionality_storage: 'granted', security_storage: 'granted',
    wait_for_update: 500
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', true);

  function leer() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
    if (!raw) return null;
    // Compatibilidad con la versión anterior (solo 'granted' / 'denied')
    if (raw === 'granted' || raw === 'denied') {
      var g = raw === 'granted';
      return { analitica: g, publicidad: g, fecha: null };
    }
    try {
      var o = JSON.parse(raw);
      if (o.fecha && (Date.now() - new Date(o.fecha).getTime()) > VIGENCIA_DIAS * 864e5) return null;
      return o;
    } catch (e) { return null; }
  }

  var estado = leer();
  var clarityCargado = false;

  function cargarClarity() {
    if (clarityCargado) return; clarityCargado = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }

  function aplicar(e) {
    var a = e && e.analitica ? 'granted' : 'denied';
    var p = e && e.publicidad ? 'granted' : 'denied';
    gtag('consent', 'update', { analytics_storage: a, ad_storage: p, ad_user_data: p, ad_personalization: p });
    if (typeof window.fbq === 'function') window.fbq('consent', p === 'granted' ? 'grant' : 'revoke');
    if (e && e.analitica) cargarClarity();
  }

  // Si ya hay decisión guardada, se aplica antes de que carguen las etiquetas
  if (estado) aplicar(estado);

  window.GogoaConsent = {
    has: function (cat) { return !!(estado && estado[cat]); },
    decided: function () { return !!estado; },
    open: function () { mostrar(true); }
  };

  /* ── Interfaz ── */
  var CSS = '' +
    '#gc-banner{position:fixed;left:16px;right:16px;bottom:16px;z-index:10050;max-width:560px;margin-left:auto;' +
    'background:#24132E;color:#FBFAFC;border-radius:18px;padding:22px;box-shadow:0 24px 60px rgba(36,19,46,.35);' +
    'font:15px/1.55 "Schibsted Grotesk",system-ui,-apple-system,sans-serif;display:none}' +
    '#gc-banner.gc-ver{display:block}' +
    '#gc-banner h2{font-size:17px;font-weight:700;margin:0 0 6px;letter-spacing:-.01em}' +
    '#gc-banner p{margin:0;color:#D9C9E6}' +
    '#gc-banner a{color:#F0ABFC}' +
    '#gc-banner .gc-fila{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}' +
    '#gc-banner button{flex:1 1 140px;min-height:46px;padding:0 16px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer;border:0}' +
    '#gc-banner .gc-si,#gc-banner .gc-no{background:#FBFAFC;color:#24132E}' +
    '#gc-banner .gc-conf{background:transparent;color:#FBFAFC;box-shadow:inset 0 0 0 1.5px rgba(251,250,252,.5)}' +
    '#gc-banner button:focus-visible{outline:3px solid #D946EF;outline-offset:2px}' +
    '#gc-panel{display:none;margin-top:14px;border-top:1px solid rgba(217,201,230,.25)}' +
    '#gc-panel.gc-ver{display:block}' +
    '#gc-panel label{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid rgba(217,201,230,.18);cursor:pointer}' +
    '#gc-panel input{width:20px;height:20px;margin-top:2px;accent-color:#D946EF;flex:none}' +
    '#gc-panel strong{display:block;color:#FBFAFC;font-weight:600}' +
    '#gc-panel span span{color:#D9C9E6;font-size:14px}' +
    '#gc-panel .gc-fija input{opacity:.6;cursor:not-allowed}';

  var HTML = '' +
    '<h2 id="gc-titulo">Cookies</h2>' +
    '<p>Usamos cookies de analítica (Google Analytics y Microsoft Clarity) y de publicidad (Google Ads y Meta) para saber qué funciona en esta web. ' +
    'Solo se activan si las aceptas. <a href="cookies.html">Más información</a></p>' +
    '<div id="gc-panel">' +
    '<label class="gc-fija"><input type="checkbox" checked disabled><span><strong>Necesarias</strong><span>Guardan tu elección sobre cookies. Siempre activas.</span></span></label>' +
    '<label><input type="checkbox" id="gc-analitica"><span><strong>Analítica</strong><span>Google Analytics y Microsoft Clarity: visitas, páginas vistas y cómo se usa la web.</span></span></label>' +
    '<label><input type="checkbox" id="gc-publicidad"><span><strong>Publicidad</strong><span>Google Ads y Meta: medir qué anuncios traen contactos y mostrar anuncios relevantes.</span></span></label>' +
    '</div>' +
    '<div class="gc-fila">' +
    '<button type="button" class="gc-no" id="gc-rechazar">Rechazar</button>' +
    '<button type="button" class="gc-conf" id="gc-configurar">Configurar</button>' +
    '<button type="button" class="gc-si" id="gc-aceptar">Aceptar</button>' +
    '</div>';

  var banner, panel;

  function guardar(e) {
    e.fecha = new Date().toISOString();
    estado = e;
    try { localStorage.setItem(KEY, JSON.stringify(e)); } catch (err) {}
    aplicar(e);
    banner.classList.remove('gc-ver');
  }

  function mostrar(conPanel) {
    if (!banner) return;
    document.getElementById('gc-analitica').checked = !!(estado && estado.analitica);
    document.getElementById('gc-publicidad').checked = !!(estado && estado.publicidad);
    panel.classList.toggle('gc-ver', !!conPanel);
    document.getElementById('gc-configurar').textContent = conPanel ? 'Guardar' : 'Configurar';
    banner.classList.add('gc-ver');
  }

  function montar() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    banner = document.createElement('div');
    banner.id = 'gc-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'gc-titulo');
    banner.innerHTML = HTML;
    document.body.appendChild(banner);
    panel = document.getElementById('gc-panel');

    document.getElementById('gc-aceptar').addEventListener('click', function () { guardar({ analitica: true, publicidad: true }); });
    document.getElementById('gc-rechazar').addEventListener('click', function () { guardar({ analitica: false, publicidad: false }); });
    document.getElementById('gc-configurar').addEventListener('click', function () {
      if (!panel.classList.contains('gc-ver')) { mostrar(true); return; }
      guardar({
        analitica: document.getElementById('gc-analitica').checked,
        publicidad: document.getElementById('gc-publicidad').checked
      });
    });
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest && ev.target.closest('[data-cookie-settings]');
      if (t) { ev.preventDefault(); mostrar(true); }
    });
    if (!estado) mostrar(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
