// GUION — ¿Por qué los precios terminan en 900? (serie "¿Por qué…? Pancho te lo explica")
// txt = subtítulo en pantalla · voz = cómo debe leerlo ElevenLabs (números en letras) · clave = palabra resaltada
(function () {
  const GUION = {
    slug: 'precios-900',
    titulo: '¿Por qué los precios terminan en 900?',
    portada: '¿Por qué todo cuesta $ 9.900?',
    frases: [
      { txt: '¿Por qué casi todo cuesta 9.900 y no 10.000?', voz: '¿Por qué casi todo cuesta nueve mil novecientos... y no diez mil?', clave: '9.900',
        escena: { tipo: 'pregunta', valor: '$ 9.900' } },
      { txt: 'Son solo cien pesos de diferencia.', clave: 'cien pesos',
        escena: { tipo: 'comparar', izq: { label: 'PRECIO', valor: '$ 9.900' }, der: { label: 'REDONDO', valor: '$ 10.000' }, nota: 'Diferencia: $ 100' } },
      { txt: 'Pero tu cerebro lee de izquierda a derecha y se queda con el primer número.', clave: 'primer número',
        escena: { tipo: 'digito', filas: ['9.900', '10.000'] } },
      { txt: 'Nueve mil y pico se siente mucho más barato que diez mil.', clave: 'más barato',
        escena: { tipo: 'comparar', izq: { label: 'SE SIENTE', valor: '9 MIL', color: 'mint' }, der: { label: 'SE SIENTE', valor: '10 MIL', color: 'red' } } },
      { txt: 'Se llama efecto del dígito izquierdo, y está estudiado.', clave: 'dígito izquierdo',
        escena: { tipo: 'dato', sello: 'EFECTO DEL DÍGITO IZQUIERDO', nota: 'Thomas y Morwitz, 2005' } },
      { txt: 'En un experimento, la misma ropa vendió más a 49 dólares que a 44 o a 54.', voz: 'En un experimento, la misma ropa vendió más a cuarenta y nueve dólares... que a cuarenta y cuatro, o a cincuenta y cuatro.', clave: 'vendió más',
        escena: { tipo: 'grafica', barras: [{ label: 'US$ 44', valor: 1 }, { label: 'US$ 49', valor: 1.4, resalta: true }, { label: 'US$ 54', valor: 0.98 }], nota: 'Anderson y Simester, 2003 · alturas ilustrativas' } },
      { txt: 'Tu truco: redondea siempre hacia arriba.', clave: 'hacia arriba',
        escena: { tipo: 'precio', de: '$ 9.900', a: '$ 10.000' } },
      { txt: 'Así sabes cuánto vas a pagar de verdad.', clave: 'de verdad',
        escena: { tipo: 'texto', grande: '$ 9.900 ≈ $ 10.000' } },
      { txt: '¿Qué otra pregunta te explico? Comenta.', clave: 'Comenta',
        escena: { tipo: 'cierre', cta: '¿Qué otra pregunta te explico?' } },
    ],
    caption: `¿Por qué casi todo cuesta $ 9.900 y no $ 10.000? 🧠

Tu cerebro lee de izquierda a derecha y se queda con el primer número: "9 mil y pico" se siente mucho más barato que "10 mil". Se llama efecto del dígito izquierdo.

🐷 Truco de Pancho: redondea siempre hacia arriba y sabrás cuánto vas a pagar de verdad.

¿Qué otra pregunta te explico? Te leo en los comentarios 👇`,
    hashtags: '#FinanzasPersonales #EducaciónFinanciera #Psicología #Precios #DatosCuriosos #PlataConPatas',
    fuentes: [
      'Thomas, M. y Morwitz, V. (2005). Penny Wise and Pound Foolish: The Left-Digit Effect in Price Cognition. Journal of Consumer Research.',
      'Anderson, E. y Simester, D. (2003). Effects of $9 Price Endings on Retail Sales. Quantitative Marketing and Economics 1, 93-110. Resumen: chicagobooth.edu/review/yours-only-1999',
    ],
  };
  if (typeof module !== 'undefined') module.exports = GUION; else globalThis.GUION = GUION;
})();
