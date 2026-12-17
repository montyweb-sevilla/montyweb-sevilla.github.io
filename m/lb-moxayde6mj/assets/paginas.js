/* Sus páginas de siempre, con los textos que tiene publicados en laboutiquejoven.es (16/12/2026).
   Al pasar a la tienda de verdad se copian igual; lo que falta (NIF y titular) lo rellena ella. */
window.PAGINAS_INFO = function (t) {
  const wa = `<a href="https://wa.me/${t.whatsapp}" target="_blank" rel="noopener">${t.telefono}</a>`
  const tabla = (cab, filas) =>
    `<div style="overflow-x:auto"><table class="tabla-stock" style="min-width:320px"><tr>${cab.map((c) => `<td><b>${c}</b></td>`).join('')}</tr>${filas
      .map((f) => `<tr>${f.map((c) => `<td style="text-align:left">${c}</td>`).join('')}</tr>`)
      .join('')}</table></div>`
  const falta = '<p style="background:#fff4d6;border-radius:10px;padding:10px 12px">[Pendiente de completar por la tienda: nombre o razón social del titular, NIF/CIF y domicilio fiscal.]</p>'
  return {
    envios: {
      t: 'Envíos y devoluciones',
      html: `<h2 style="font-size:20px;margin:8px 0">Envíos a toda la península</h2>
        <p>Preparamos tu pedido en cuanto nos llega y te avisamos por WhatsApp. Los plazos de la paquetería suelen ser de 24–72 horas laborables. Si estás en Baleares, Canarias, Ceuta o Melilla, escríbenos y lo vemos.</p>
        <p><b>Envío a domicilio:</b> verás la tarifa en la cesta antes de pagar.<br><b>Recogida en tienda:</b> gratis. Te avisamos por WhatsApp en cuanto esté lista.</p>
        <p>Cuando salga el paquete te mandamos el número de seguimiento.</p>
        <h2 style="font-size:20px;margin:18px 0 8px">Devoluciones</h2>
        <p>No se admiten devoluciones. Para que aciertes a la primera, antes de comprar escríbenos por WhatsApp al ${wa}: te decimos cómo sienta cada prenda y qué talla te va.</p>
        <h2 style="font-size:20px;margin:18px 0 8px">¿Y si llega algo mal?</h2>
        <p>Si una prenda llega defectuosa o no es la que pediste, mándanos una foto por WhatsApp y te la reponemos sin coste.</p>`,
    },
    tallas: {
      t: 'Guía de tallas',
      html: `<p>Cada marca talla a su manera. Esta guía es la referencia general: si dudas entre dos tallas, escríbenos por WhatsApp y te decimos cuál coger.</p>
        <p><b>Talla única (36 a 44/46):</b> cintura elástica o corte amplio. <b>Tallas dobles (S-M, M-L, L-XL, XL-2XL):</b> si estás entre las dos, coge la mayor. <b>Tallas grandes:</b> pantalones y conjuntos hasta la 50 y sudaderas de hombre hasta la XXXL.</p>
        <h2 style="font-size:20px;margin:16px 0 8px">Mujer</h2>
        ${tabla(['Talla', 'Equivale', 'Pecho', 'Cintura', 'Cadera'], [['XS', '34–36', '82–86', '63–67', '89–93'], ['S', '36–38', '86–90', '67–71', '93–97'], ['M', '40–42', '94–98', '75–79', '101–105'], ['L', '44–46', '102–106', '83–87', '109–113'], ['XL', '48–50', '110–114', '91–95', '117–121'], ['XXL', '52', '118', '99', '125']])}
        <h2 style="font-size:20px;margin:16px 0 8px">Hombre</h2>
        ${tabla(['Talla', 'Cuello', 'Pecho', 'Cintura'], [['S', '38', '92–96', '78–82'], ['M', '40', '98–102', '84–88'], ['L', '42', '104–108', '90–94'], ['XL', '44', '110–114', '96–100'], ['XXL', '46', '116–120', '102–106']])}
        <h2 style="font-size:20px;margin:16px 0 8px">Pantalones y vaqueros (cintura)</h2>
        ${tabla(['Mujer', 'Cintura', 'Hombre', 'Cintura'], [['34', '63', '38', '78'], ['36', '67', '40', '82'], ['38', '71', '42', '86'], ['40', '75', '44', '90'], ['42', '79', '46', '94'], ['44', '83', '48', '98']])}
        <h2 style="font-size:20px;margin:16px 0 8px">Calzado</h2>
        <p>Numeración española. Mide tu pie descalzo, del talón al dedo más largo, y suma medio centímetro.</p>
        ${tabla(['Talla', 'Largo del pie'], [['36', '23,0 cm'], ['37', '23,7 cm'], ['38', '24,3 cm'], ['39', '25,0 cm'], ['40', '25,7 cm'], ['41', '26,3 cm'], ['42', '27,0 cm'], ['43', '27,7 cm'], ['44', '28,3 cm'], ['45', '29,0 cm']])}
        <p style="color:var(--suave);font-size:15px">Medidas en centímetros.</p>`,
    },
    preguntas: {
      t: 'Preguntas frecuentes',
      html: `<p><b>¿Hacéis envíos a toda la península?</b><br>Sí. Preparamos tu pedido en cuanto nos llega, te avisamos por WhatsApp y suele llegar en 24–72 horas laborables.</p>
        <p><b>¿Puedo recoger el pedido en la tienda?</b><br>Sí, y es gratis. Elige «Recogida en la tienda» al pagar y te avisamos por WhatsApp cuando esté preparado.</p>
        <p><b>¿Admitís devoluciones?</b><br>No, no admitimos devoluciones. Por eso, antes de pedir, escríbenos por WhatsApp al ${wa} y te ayudamos a elegir la talla.</p>
        <p><b>No sé qué talla coger, ¿me ayudáis?</b><br>Para eso estamos. Mira la <a href="#/info/tallas">guía de tallas</a> y, si sigues dudando, mándanos un mensaje.</p>
        <p><b>¿Cómo puedo pagar?</b><br>Con tarjeta, Apple Pay, Google Pay, Bizum o PayPal, por transferencia, o en la tienda al recoger. En la tienda física también aceptamos efectivo y Bizum.</p>
        <p><b>¿La ropa que veo en Instagram está en la web?</b><br>Vamos subiendo la tienda poco a poco. Si has visto algo en Instagram o Facebook y no lo encuentras aquí, mándanos la foto por WhatsApp.</p>
        <p><b>¿Tenéis tienda física?</b><br>Sí, en ${t.direccion}, ${t.pueblo}.</p>`,
    },
    contacto: {
      t: 'Contacto',
      html: `<p>Estamos en La Algaba, a diez minutos de Sevilla. Ven a probarte lo que quieras o escríbenos.</p>
        <p><b>La tienda</b><br>${t.direccion}<br>${t.pueblo}</p><p><b>Horario</b><br>${t.horario}</p>
        <p><b>Teléfono y WhatsApp</b><br>${wa} · ${t.telefono2}</p><p><b>Correo</b><br>${t.correo}</p>
        <a class="btn wa ancho" href="https://wa.me/${t.whatsapp}" target="_blank" rel="noopener">Escribir por WhatsApp</a>
        <a class="btn ancho" style="margin-top:10px" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('La Boutique, Avenida de la Libertad 5, La Algaba')}" target="_blank" rel="noopener">Cómo llegar</a>`,
    },
    sobre: {
      t: 'Sobre nosotras',
      html: `<p>Somos una tienda de las de toda la vida, en el centro de La Algaba. De las que se saben tu talla, te guardan la prenda que te gustó y te dicen la verdad cuando algo no te favorece.</p>
        <p>Cada semana entran novedades a la tienda. Síguenos en Instagram: @la_boutiq_ue_.</p>
        <p><b>Elegimos prenda a prenda.</b> Si no nos la pondríamos nosotras, no entra en la tienda.<br><b>Tallas reales y consejo de verdad.</b><br><b>Precio de tienda de barrio.</b></p>
        <p>Lo que ves en la tienda lo puedes pedir desde casa. Enviamos a toda la península y, si vives cerca, puedes recoger en tienda sin pagar envío.</p>`,
    },
    'aviso-legal': {
      t: 'Aviso legal',
      html: `<p>En cumplimiento de la Ley 34/2002 de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE):</p>${falta}
        <p><b>Nombre comercial:</b> La Boutique<br><b>Domicilio:</b> ${t.direccion}, ${t.pueblo}<br><b>Correo:</b> ${t.correo}<br><b>Teléfono:</b> ${t.telefono}</p>
        <p>Este sitio web tiene por objeto la venta de prendas de vestir, calzado y complementos de mujer y hombre, y dar información de la tienda física.</p>`,
    },
    privacidad: {
      t: 'Política de privacidad',
      html: `<p>Usamos tus datos (nombre, correo, teléfono y dirección) solo para preparar y enviar tu pedido y avisarte de cómo va. No los vendemos ni los cedemos, salvo a la empresa de paquetería para entregarte el pedido y a la pasarela de pago para cobrarlo.</p>
        <p>Puedes pedir verlos, corregirlos o borrarlos escribiendo a ${t.correo}.</p>
        <p style="color:var(--suave);font-size:15px">En la tienda de verdad va aquí su política completa, adaptada a la nueva web (ya no la gestiona Shopify).</p>`,
    },
    condiciones: {
      t: 'Condiciones de compra',
      html: `${falta}<p><b>Productos y precios.</b> Los precios están en euros e incluyen el IVA. Los gastos de envío se muestran antes de confirmar el pedido. Las fotos son orientativas.</p>
        <p><b>Disponibilidad.</b> Trabajamos con el stock real de la tienda física: si algo no estuviera disponible después de tu pedido, te avisamos y te devolvemos el importe de ese artículo.</p>
        <p><b>Pedido y confirmación.</b> Recibirás un correo con la confirmación del pedido.</p>
        <p><b>Formas de pago.</b> Las que ves en la pantalla de pago. El cobro con tarjeta, Bizum o PayPal se hace al confirmar el pedido.</p>
        <p><b>Envíos y devoluciones.</b> Se rigen por nuestra <a href="#/info/envios">política de envíos y devoluciones</a>.</p>
        <p><b>Garantía.</b> Todos los artículos tienen la garantía legal de conformidad. Hay hojas de reclamaciones en la tienda física.</p>
        <p><b>Legislación.</b> Estas condiciones se rigen por la legislación española.</p>`,
    },
    cookies: {
      t: 'Cookies',
      html: `<p>Esta tienda no usa cookies de publicidad ni de análisis. La cesta y el pedido se guardan en tu propio móvil, solo para que funcionen.</p><p>La letra de la página se carga de Google Fonts y las fotos de las prendas, del servidor de Shopify: al servirlas, esos servidores reciben tu dirección IP, como con cualquier imagen de internet.</p>`,
    },
  }
}
