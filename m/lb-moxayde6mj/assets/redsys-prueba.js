/* Pago por Redsys en MODO DE PRUEBA (solo para la muestra).
 *
 * Redsys es el sistema de pago de los bancos españoles: el «TPV virtual» que Tere pediría a su banco.
 * Aquí se usa su entorno de pruebas público (sis-t.redsys.es) con el comercio de pruebas que publica
 * Redsys para todo el mundo (999008881, terminal 1). No se cobra nada: solo acepta tarjetas de prueba.
 *
 * OJO: en la tienda de verdad la firma NO se hace en la página. La hace el servidor con la clave
 * secreta del comercio de Tere, que nunca va en el navegador, y el pedido se da por pagado cuando el
 * banco avisa al servidor. Aquí la clave es la pública de pruebas, por eso se puede firmar en la página.
 */
(function () {
  'use strict'

  const URL_PRUEBAS = 'https://sis-t.redsys.es:25443/sis/realizarPago'
  const COMERCIO = '999008881'
  const TERMINAL = '1'
  const CLAVE_PRUEBAS = 'sq7HjrUOBfKmC576ILgskD5srU870gJ7'
  /** Tarjeta de prueba que publica Redsys (no es de nadie). */
  const TARJETA_PRUEBA = { numero: '4548 8100 0000 0003', caduca: '12/49', cvv: '123' }

  /* ── 3DES (DES-EDE3) en modo CBC, solo cifrar: lo pide Redsys para sacar la clave de cada pedido ── */
  const PC1 = [57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18, 10, 2, 59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36,
    63, 55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38, 30, 22, 14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4]
  const PC2 = [14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10, 23, 19, 12, 4, 26, 8, 16, 7, 27, 20, 13, 2,
    41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48, 44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32]
  const GIROS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1]
  const IP = [58, 50, 42, 34, 26, 18, 10, 2, 60, 52, 44, 36, 28, 20, 12, 4, 62, 54, 46, 38, 30, 22, 14, 6, 64, 56, 48, 40, 32, 24, 16, 8,
    57, 49, 41, 33, 25, 17, 9, 1, 59, 51, 43, 35, 27, 19, 11, 3, 61, 53, 45, 37, 29, 21, 13, 5, 63, 55, 47, 39, 31, 23, 15, 7]
  const FP = [40, 8, 48, 16, 56, 24, 64, 32, 39, 7, 47, 15, 55, 23, 63, 31, 38, 6, 46, 14, 54, 22, 62, 30, 37, 5, 45, 13, 53, 21, 61, 29,
    36, 4, 44, 12, 52, 20, 60, 28, 35, 3, 43, 11, 51, 19, 59, 27, 34, 2, 42, 10, 50, 18, 58, 26, 33, 1, 41, 9, 49, 17, 57, 25]
  const E = [32, 1, 2, 3, 4, 5, 4, 5, 6, 7, 8, 9, 8, 9, 10, 11, 12, 13, 12, 13, 14, 15, 16, 17,
    16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 24, 25, 24, 25, 26, 27, 28, 29, 28, 29, 30, 31, 32, 1]
  const P = [16, 7, 20, 21, 29, 12, 28, 17, 1, 15, 23, 26, 5, 18, 31, 10, 2, 8, 24, 14, 32, 27, 3, 9, 19, 13, 30, 6, 22, 11, 4, 25]
  const S = [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7, 0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8,
      4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0, 15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13],
    [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10, 3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5,
      0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15, 13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9],
    [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8, 13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1,
      13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7, 1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12],
    [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15, 13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9,
      10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4, 3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14],
    [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9, 14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6,
      4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14, 11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3],
    [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11, 10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8,
      9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6, 4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13],
    [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1, 13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6,
      1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2, 6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12],
    [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7, 1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2,
      7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8, 2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11],
  ]

  // Bits como arrays de 0/1: lento, pero claro, y solo se cifran 8-16 bytes por pedido.
  const aBits = (bytes) => { const b = []; for (const x of bytes) for (let i = 7; i >= 0; i--) b.push((x >> i) & 1); return b }
  const aBytes = (bits) => { const o = new Uint8Array(bits.length / 8); for (let i = 0; i < bits.length; i++) o[i >> 3] |= bits[i] << (7 - (i & 7)); return o }
  const permutar = (bits, tabla) => tabla.map((n) => bits[n - 1])
  const girar = (bits, n) => bits.slice(n).concat(bits.slice(0, n))

  function subclaves(clave8) {
    const k = permutar(aBits(clave8), PC1)
    let c = k.slice(0, 28), d = k.slice(28)
    return GIROS.map((g) => { c = girar(c, g); d = girar(d, g); return permutar(c.concat(d), PC2) })
  }

  function bloqueDES(bloque8, subs, descifrar) {
    const b = permutar(aBits(bloque8), IP)
    let l = b.slice(0, 32), r = b.slice(32)
    for (let ronda = 0; ronda < 16; ronda++) {
      const k = subs[descifrar ? 15 - ronda : ronda]
      const x = permutar(r, E).map((v, i) => v ^ k[i])
      const s = []
      for (let j = 0; j < 8; j++) {
        const t = x.slice(j * 6, j * 6 + 6)
        const v = S[j][(t[0] << 5) | (t[5] << 4) | (t[1] << 3) | (t[2] << 2) | (t[3] << 1) | t[4]]
        s.push((v >> 3) & 1, (v >> 2) & 1, (v >> 1) & 1, v & 1)
      }
      const f = permutar(s, P)
      const nr = l.map((v, i) => v ^ f[i])
      l = r
      r = nr
    }
    return aBytes(permutar(r.concat(l), FP))
  }

  /** 3DES-CBC con vector cero y relleno de ceros, como pide Redsys. Clave de 24 bytes. */
  function tdesCbc(clave24, datos) {
    const k1 = subclaves(clave24.slice(0, 8)), k2 = subclaves(clave24.slice(8, 16)), k3 = subclaves(clave24.slice(16, 24))
    const n = Math.ceil(datos.length / 8) * 8 || 8
    const ent = new Uint8Array(n)
    ent.set(datos)
    const sal = new Uint8Array(n)
    let prev = new Uint8Array(8)
    for (let i = 0; i < n; i += 8) {
      const blq = ent.slice(i, i + 8).map((v, j) => v ^ prev[j])
      const c = bloqueDES(bloqueDES(bloqueDES(blq, k1, false), k2, true), k3, false)
      sal.set(c, i)
      prev = c
    }
    return sal
  }

  const deB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
  const aB64 = (bytes) => btoa(String.fromCharCode(...bytes))
  const utf8 = (s) => new TextEncoder().encode(s)
  const b64Json = (obj) => aB64(utf8(JSON.stringify(obj)))

  async function hmac(claveBytes, texto) {
    const k = await crypto.subtle.importKey('raw', claveBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    return new Uint8Array(await crypto.subtle.sign('HMAC', k, utf8(texto)))
  }

  /** Firma HMAC_SHA256_V1 de Redsys. */
  async function firmar(params) {
    const mp = b64Json(params)
    const claveDelPedido = tdesCbc(deB64(CLAVE_PRUEBAS), utf8(params.DS_MERCHANT_ORDER))
    return { Ds_SignatureVersion: 'HMAC_SHA256_V1', Ds_MerchantParameters: mp, Ds_Signature: aB64(await hmac(claveDelPedido, mp)) }
  }

  /** Comprueba la firma que devuelve Redsys al volver (viene en base64 «de URL»). */
  async function comprobarVuelta(mp, firma) {
    try {
      const datos = JSON.parse(new TextDecoder().decode(deB64(mp.replace(/-/g, '+').replace(/_/g, '/'))))
      const orden = datos.Ds_Order || datos.DS_ORDER
      const esperada = aB64(await hmac(tdesCbc(deB64(CLAVE_PRUEBAS), utf8(orden)), mp)).replace(/\+/g, '-').replace(/\//g, '_')
      return { ok: esperada === firma.replace(/\+/g, '-').replace(/\//g, '_'), datos }
    } catch (e) {
      return { ok: false, datos: null }
    }
  }

  /** Número de pedido para Redsys: 4 cifras + 8 letras o cifras al azar (el comercio de pruebas es de todos). */
  function ordenRedsys(num) {
    const azar = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('')
    return String(num).padStart(4, '0').slice(-4) + azar
  }

  /** Manda a la clienta a la página de pago del banco (Redsys, pruebas). metodo: 'tarjeta' | 'bizum'. */
  async function pagar(pedido, metodo, orden) {
    const vuelta = location.origin + location.pathname
    const params = {
      DS_MERCHANT_AMOUNT: String(Math.round(pedido.total * 100)),
      DS_MERCHANT_ORDER: orden,
      DS_MERCHANT_MERCHANTCODE: COMERCIO,
      DS_MERCHANT_CURRENCY: '978',
      DS_MERCHANT_TRANSACTIONTYPE: '0',
      DS_MERCHANT_TERMINAL: TERMINAL,
      DS_MERCHANT_PAYMETHODS: metodo === 'bizum' ? 'z' : 'C',
      DS_MERCHANT_MERCHANTNAME: 'La Boutique (muestra)',
      DS_MERCHANT_PRODUCTDESCRIPTION: 'Pedido ' + pedido.num,
      DS_MERCHANT_TITULAR: (pedido.cliente && pedido.cliente.nombre || '').slice(0, 60),
      DS_MERCHANT_CONSUMERLANGUAGE: '1',
      DS_MERCHANT_URLOK: vuelta + '?pago=ok&pedido=' + encodeURIComponent(pedido.id),
      DS_MERCHANT_URLKO: vuelta + '?pago=ko&pedido=' + encodeURIComponent(pedido.id),
    }
    const firmado = await firmar(params)
    const f = document.createElement('form')
    f.method = 'POST'
    f.action = URL_PRUEBAS
    for (const [k, v] of Object.entries(firmado)) {
      const i = document.createElement('input')
      i.type = 'hidden'
      i.name = k
      i.value = v
      f.appendChild(i)
    }
    document.body.appendChild(f)
    f.submit()
  }

  window.LBRedsys = { pagar, firmar, comprobarVuelta, ordenRedsys, tdesCbc, TARJETA_PRUEBA }
})()
