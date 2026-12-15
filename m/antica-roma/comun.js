/*
 * Lo que comparten la carta y el panel de la muestra de Antica Roma:
 * idiomas, textos, alérgenos, precios, horario y dónde se guardan los cambios.
 * Es una MUESTRA: los cambios del panel se guardan solo en el navegador de ese móvil (localStorage),
 * sin cuenta y sin servidor. En la carta de verdad irían a Firestore, como las del Sabores y el Hermandad.
 */
(function () {
  'use strict';

  var CLAVE = 'antica-roma-muestra-v1';
  var CLAVE_IDIOMA = 'antica-roma-idioma';
  var CLAVE_FILTRO = 'antica-roma-sin-alergenos';

  var IDIOMAS = [
    { c: 'es', f: '🇪🇸', l: 'Español' },
    { c: 'en', f: '🇬🇧', l: 'English' },
    { c: 'de', f: '🇩🇪', l: 'Deutsch' },
    { c: 'pt', f: '🇵🇹', l: 'Português' },
    { c: 'fr', f: '🇫🇷', l: 'Français' },
  ];
  var LOCALES = { es: 'es-ES', en: 'en-GB', de: 'de-DE', pt: 'pt-PT', fr: 'fr-FR' };

  var ALERGENOS = ['gluten', 'huevo', 'lacteo', 'mostaza', 'soja', 'sulfitos', 'apio', 'cacahuetes',
    'crustaceo', 'pescado', 'sesamo', 'fruto-cascara', 'altramuces', 'molusco'];

  var NOMBRE_ALERGENO = {
    gluten: { es: 'Gluten', en: 'Gluten', de: 'Gluten', pt: 'Glúten', fr: 'Gluten' },
    huevo: { es: 'Huevo', en: 'Egg', de: 'Ei', pt: 'Ovo', fr: 'Œuf' },
    lacteo: { es: 'Lácteos', en: 'Dairy', de: 'Milch', pt: 'Lácteos', fr: 'Lait' },
    mostaza: { es: 'Mostaza', en: 'Mustard', de: 'Senf', pt: 'Mostarda', fr: 'Moutarde' },
    soja: { es: 'Soja', en: 'Soy', de: 'Soja', pt: 'Soja', fr: 'Soja' },
    sulfitos: { es: 'Sulfitos', en: 'Sulphites', de: 'Sulfite', pt: 'Sulfitos', fr: 'Sulfites' },
    apio: { es: 'Apio', en: 'Celery', de: 'Sellerie', pt: 'Aipo', fr: 'Céleri' },
    cacahuetes: { es: 'Cacahuetes', en: 'Peanuts', de: 'Erdnüsse', pt: 'Amendoins', fr: 'Arachides' },
    crustaceo: { es: 'Crustáceos', en: 'Crustaceans', de: 'Krebstiere', pt: 'Crustáceos', fr: 'Crustacés' },
    pescado: { es: 'Pescado', en: 'Fish', de: 'Fisch', pt: 'Peixe', fr: 'Poisson' },
    sesamo: { es: 'Sésamo', en: 'Sesame', de: 'Sesam', pt: 'Sésamo', fr: 'Sésame' },
    'fruto-cascara': { es: 'Frutos de cáscara', en: 'Tree nuts', de: 'Schalenfrüchte', pt: 'Frutos de casca', fr: 'Fruits à coque' },
    altramuces: { es: 'Altramuces', en: 'Lupin', de: 'Lupinen', pt: 'Tremoço', fr: 'Lupin' },
    molusco: { es: 'Moluscos', en: 'Molluscs', de: 'Weichtiere', pt: 'Moluscos', fr: 'Mollusques' },
  };

  var TEXTOS = {
    es: {
      idioma: 'Idioma', abiertoHasta: 'Abierto · cierra a las {h}', abreHoy: 'Cerrado · abre a las {h}',
      abreManana: 'Cerrado · abre mañana a las {h}', abreDia: 'Cerrado · abre el {d} a las {h}',
      horario: 'Horario', cerrado: 'Cerrado', y: 'y', verHorario: 'Ver el horario',
      filtro: '¿Alguna alergia?', filtroTitulo: '¿Qué no puedes comer?', filtroAyuda: 'Quitamos de la carta los platos que lo llevan.',
      filtroVer: 'Enséñame lo que puedo comer', filtroQuitar: 'Quitar filtro', filtroSin: 'Sin:',
      filtroOcultos: '{n} platos ocultos por el filtro', filtroUno: '1 plato oculto por el filtro',
      filtroNota: 'Algunos platos pueden contener trazas. Confírmalo siempre con nuestro personal.',
      leyenda: 'Qué significa cada icono', leyendaTitulo: 'Alérgenos', leyendaAyuda: 'Estos son los iconos que verás debajo de cada plato.',
      pregunta: 'Pregunta por los alérgenos', bebidasPregunta: 'Pregunta por los alérgenos de las bebidas',
      orientativos: 'Alérgenos orientativos, sacados de nuestra carta de papel. Confírmalos con nosotros antes de pedir.',
      alergia: '¿Tienes alguna alergia o intolerancia? Avísanos y te ayudamos.', iva: 'Precios con IVA incluido',
      llamar: 'Llamar', whatsapp: 'WhatsApp', reservar: 'Reserva tu mesa', comoLlegar: 'Cómo llegar',
      recomendado: 'Recomendación de la casa', firma: 'Carta digital · Don Monty', cerrar: 'Cerrar', secciones: 'Secciones de la carta',
      whatsTexto: 'Hola, quería reservar una mesa en Antica Roma.', alergenosDe: 'Alérgenos',
    },
    en: {
      idioma: 'Language', abiertoHasta: 'Open · closes at {h}', abreHoy: 'Closed · opens at {h}',
      abreManana: 'Closed · opens tomorrow at {h}', abreDia: 'Closed · opens {d} at {h}',
      horario: 'Opening hours', cerrado: 'Closed', y: 'and', verHorario: 'See opening hours',
      filtro: 'Any allergies?', filtroTitulo: "What can't you eat?", filtroAyuda: "We'll hide the dishes that contain it.",
      filtroVer: 'Show me what I can eat', filtroQuitar: 'Clear filter', filtroSin: 'Without:',
      filtroOcultos: '{n} dishes hidden by the filter', filtroUno: '1 dish hidden by the filter',
      filtroNota: 'Some dishes may contain traces. Always check with our staff.',
      leyenda: 'What each icon means', leyendaTitulo: 'Allergens', leyendaAyuda: 'These are the icons you will see under each dish.',
      pregunta: 'Ask us about allergens', bebidasPregunta: 'Ask us about allergens in drinks',
      orientativos: 'Allergens are a guide only, taken from our printed menu. Please check with us before ordering.',
      alergia: 'Any allergies or intolerances? Let us know and we will help.', iva: 'Prices include VAT',
      llamar: 'Call', whatsapp: 'WhatsApp', reservar: 'Book a table', comoLlegar: 'Directions',
      recomendado: 'House recommendations', firma: 'Digital menu · Don Monty', cerrar: 'Close', secciones: 'Menu sections',
      whatsTexto: 'Hello, I would like to book a table at Antica Roma.', alergenosDe: 'Allergens',
    },
    de: {
      idioma: 'Sprache', abiertoHasta: 'Geöffnet · schließt um {h}', abreHoy: 'Geschlossen · öffnet um {h}',
      abreManana: 'Geschlossen · öffnet morgen um {h}', abreDia: 'Geschlossen · öffnet {d} um {h}',
      horario: 'Öffnungszeiten', cerrado: 'Geschlossen', y: 'und', verHorario: 'Öffnungszeiten ansehen',
      filtro: 'Haben Sie Allergien?', filtroTitulo: 'Was dürfen Sie nicht essen?', filtroAyuda: 'Wir blenden die Gerichte aus, die es enthalten.',
      filtroVer: 'Zeigen Sie mir, was ich essen kann', filtroQuitar: 'Filter entfernen', filtroSin: 'Ohne:',
      filtroOcultos: '{n} Gerichte durch den Filter ausgeblendet', filtroUno: '1 Gericht durch den Filter ausgeblendet',
      filtroNota: 'Einige Gerichte können Spuren enthalten. Bitte fragen Sie immer unser Personal.',
      leyenda: 'Was die Symbole bedeuten', leyendaTitulo: 'Allergene', leyendaAyuda: 'Diese Symbole finden Sie unter jedem Gericht.',
      pregunta: 'Fragen Sie nach Allergenen', bebidasPregunta: 'Fragen Sie nach Allergenen in Getränken',
      orientativos: 'Allergenangaben nur zur Orientierung, aus unserer gedruckten Karte. Bitte fragen Sie uns vor der Bestellung.',
      alergia: 'Allergien oder Unverträglichkeiten? Sagen Sie uns Bescheid, wir helfen gern.', iva: 'Preise inkl. MwSt.',
      llamar: 'Anrufen', whatsapp: 'WhatsApp', reservar: 'Tisch reservieren', comoLlegar: 'Anfahrt',
      recomendado: 'Empfehlungen des Hauses', firma: 'Digitale Speisekarte · Don Monty', cerrar: 'Schließen', secciones: 'Bereiche der Karte',
      whatsTexto: 'Hallo, ich möchte gern einen Tisch im Antica Roma reservieren.', alergenosDe: 'Allergene',
    },
    pt: {
      idioma: 'Idioma', abiertoHasta: 'Aberto · fecha às {h}', abreHoy: 'Fechado · abre às {h}',
      abreManana: 'Fechado · abre amanhã às {h}', abreDia: 'Fechado · abre {d} às {h}',
      horario: 'Horário', cerrado: 'Fechado', y: 'e', verHorario: 'Ver o horário',
      filtro: 'Alguma alergia?', filtroTitulo: 'O que não pode comer?', filtroAyuda: 'Escondemos os pratos que o contêm.',
      filtroVer: 'Mostre-me o que posso comer', filtroQuitar: 'Remover filtro', filtroSin: 'Sem:',
      filtroOcultos: '{n} pratos ocultos pelo filtro', filtroUno: '1 prato oculto pelo filtro',
      filtroNota: 'Alguns pratos podem conter vestígios. Confirme sempre com o nosso pessoal.',
      leyenda: 'O que significa cada ícone', leyendaTitulo: 'Alergénios', leyendaAyuda: 'Estes são os ícones que verá debaixo de cada prato.',
      pregunta: 'Pergunte pelos alergénios', bebidasPregunta: 'Pergunte pelos alergénios das bebidas',
      orientativos: 'Alergénios indicativos, tirados da nossa carta impressa. Confirme connosco antes de pedir.',
      alergia: 'Tem alguma alergia ou intolerância? Avise-nos e ajudamos.', iva: 'Preços com IVA incluído',
      llamar: 'Ligar', whatsapp: 'WhatsApp', reservar: 'Reserve a sua mesa', comoLlegar: 'Como chegar',
      recomendado: 'Sugestões da casa', firma: 'Carta digital · Don Monty', cerrar: 'Fechar', secciones: 'Secções da carta',
      whatsTexto: 'Olá, gostaria de reservar uma mesa no Antica Roma.', alergenosDe: 'Alergénios',
    },
    fr: {
      idioma: 'Langue', abiertoHasta: 'Ouvert · ferme à {h}', abreHoy: 'Fermé · ouvre à {h}',
      abreManana: 'Fermé · ouvre demain à {h}', abreDia: 'Fermé · ouvre {d} à {h}',
      horario: 'Horaires', cerrado: 'Fermé', y: 'et', verHorario: 'Voir les horaires',
      filtro: 'Une allergie ?', filtroTitulo: 'Que ne pouvez-vous pas manger ?', filtroAyuda: 'Nous masquons les plats qui en contiennent.',
      filtroVer: 'Montrez-moi ce que je peux manger', filtroQuitar: 'Retirer le filtre', filtroSin: 'Sans :',
      filtroOcultos: '{n} plats masqués par le filtre', filtroUno: '1 plat masqué par le filtre',
      filtroNota: 'Certains plats peuvent contenir des traces. Vérifiez toujours avec notre personnel.',
      leyenda: 'Ce que signifie chaque icône', leyendaTitulo: 'Allergènes', leyendaAyuda: 'Voici les icônes affichées sous chaque plat.',
      pregunta: 'Demandez-nous les allergènes', bebidasPregunta: 'Demandez-nous les allergènes des boissons',
      orientativos: 'Allergènes donnés à titre indicatif, repris de notre carte imprimée. Vérifiez avec nous avant de commander.',
      alergia: 'Une allergie ou une intolérance ? Prévenez-nous, nous vous aiderons.', iva: 'Prix TTC',
      llamar: 'Appeler', whatsapp: 'WhatsApp', reservar: 'Réservez votre table', comoLlegar: 'Itinéraire',
      recomendado: 'Suggestions de la maison', firma: 'Carte digitale · Don Monty', cerrar: 'Fermer', secciones: 'Rubriques de la carte',
      whatsTexto: "Bonjour, je voudrais réserver une table à l'Antica Roma.", alergenosDe: 'Allergènes',
    },
  };

  function esIdioma(v) {
    return IDIOMAS.some(function (i) { return i.c === v; });
  }

  function t(idioma, clave, vars) {
    var s = (TEXTOS[idioma] && TEXTOS[idioma][clave]) || TEXTOS.es[clave] || clave;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }

  /** El texto en el idioma pedido, o el español si no hay traducción. */
  function tr(idioma, base, i18n) {
    if (idioma === 'es' || !i18n) return base || '';
    var v = i18n[idioma];
    return v && String(v).trim() ? v : base || '';
  }

  function nombreAlergeno(idioma, clave) {
    var n = NOMBRE_ALERGENO[clave];
    return n ? n[idioma] || n.es : clave;
  }

  /** «5,5 €» como en su carta de papel; en los otros idiomas, con su formato («€5.50»). */
  function precio(n, idioma) {
    if (typeof n !== 'number' || !isFinite(n)) return '';
    if (idioma === 'es') return String(Math.round(n * 100) / 100).replace('.', ',') + ' €';
    var entero = Math.round(n * 100) % 100 === 0;
    return new Intl.NumberFormat(LOCALES[idioma] || 'es-ES', {
      style: 'currency', currency: 'EUR', minimumFractionDigits: entero ? 0 : 2, maximumFractionDigits: 2,
    }).format(n);
  }

  function copia(o) { return JSON.parse(JSON.stringify(o)); }

  /** La carta que se enseña: la del panel si se cambió en este móvil, o la de fábrica. */
  function cargar() {
    try {
      var s = localStorage.getItem(CLAVE);
      if (s) {
        var d = JSON.parse(s);
        if (d && d.version === window.AR_FABRICA.version && Array.isArray(d.secciones)) return { datos: d, local: true };
      }
    } catch (e) { /* sin almacenamiento o copia rota: la de fábrica */ }
    return { datos: copia(window.AR_FABRICA), local: false };
  }

  function guardar(datos) {
    datos.guardado = new Date().toISOString();
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  }

  function volverAFabrica() {
    try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
  }

  function minutos(hhmm) {
    var p = String(hhmm || '').split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1] || '0', 10);
  }

  /** Nombre del día (0 = lunes) en el idioma de la carta. */
  function nombreDia(idioma, i) {
    var base = new Date(2026, 11, 14 + i); // el 14/12/2026 fue lunes
    var s = new Intl.DateTimeFormat(LOCALES[idioma] || 'es-ES', { weekday: 'long' }).format(base);
    return idioma === 'en' || idioma === 'de' ? s : s.toLowerCase();
  }

  function tramosTxt(idioma, tramos) {
    if (!tramos || !tramos.length) return t(idioma, 'cerrado');
    return tramos.map(function (tr2) { return tr2[0] + '–' + tr2[1]; }).join(' ' + t(idioma, 'y') + ' ');
  }

  /** «Abierto · cierra a las 15:30» o «Cerrado · abre el martes a las 13:30», con la hora del móvil. */
  function estado(idioma, horario, ahora) {
    ahora = ahora || new Date();
    var hoy = (ahora.getDay() + 6) % 7;
    var m = ahora.getHours() * 60 + ahora.getMinutes();
    var deHoy = horario[hoy] || [];
    for (var i = 0; i < deHoy.length; i++) {
      if (m >= minutos(deHoy[i][0]) && m < minutos(deHoy[i][1])) return { abierto: true, txt: t(idioma, 'abiertoHasta', { h: deHoy[i][1] }) };
    }
    for (var j = 0; j < deHoy.length; j++) {
      if (minutos(deHoy[j][0]) > m) return { abierto: false, txt: t(idioma, 'abreHoy', { h: deHoy[j][0] }) };
    }
    for (var k = 1; k <= 7; k++) {
      var dia = (hoy + k) % 7;
      var tramos = horario[dia] || [];
      if (tramos.length) {
        if (k === 1) return { abierto: false, txt: t(idioma, 'abreManana', { h: tramos[0][0] }) };
        return { abierto: false, txt: t(idioma, 'abreDia', { d: nombreDia(idioma, dia), h: tramos[0][0] }) };
      }
    }
    return { abierto: false, txt: t(idioma, 'cerrado') };
  }

  function idiomaGuardado() {
    try {
      var g = localStorage.getItem(CLAVE_IDIOMA);
      if (esIdioma(g)) return g;
    } catch (e) { /* nada */ }
    var lista = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es'];
    for (var i = 0; i < lista.length; i++) {
      var c = String(lista[i] || '').slice(0, 2).toLowerCase();
      if (esIdioma(c)) return c;
    }
    return 'es';
  }

  function guardarIdioma(c) {
    try { localStorage.setItem(CLAVE_IDIOMA, c); } catch (e) { /* nada */ }
  }

  function filtroGuardado() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE_FILTRO) || '[]');
      return Array.isArray(v) ? v.filter(function (x) { return ALERGENOS.indexOf(x) >= 0; }) : [];
    } catch (e) { return []; }
  }

  function guardarFiltro(v) {
    try { localStorage.setItem(CLAVE_FILTRO, JSON.stringify(v)); } catch (e) { /* nada */ }
  }

  /** Para escribir texto en el HTML sin que se cuele nada. */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  window.AR = {
    IDIOMAS: IDIOMAS, LOCALES: LOCALES, ALERGENOS: ALERGENOS, t: t, tr: tr, nombreAlergeno: nombreAlergeno,
    precio: precio, copia: copia, cargar: cargar, guardar: guardar, volverAFabrica: volverAFabrica,
    estado: estado, nombreDia: nombreDia, tramosTxt: tramosTxt, idiomaGuardado: idiomaGuardado,
    guardarIdioma: guardarIdioma, filtroGuardado: filtroGuardado, guardarFiltro: guardarFiltro, esc: esc,
    esIdioma: esIdioma,
  };
})();
