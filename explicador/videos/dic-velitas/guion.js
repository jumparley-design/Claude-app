// GUION — Serie "¿Por qué en diciembre…?" · Ep. 1: ¿Por qué prendemos velitas el 7 de diciembre?
(function () {
  const GUION = {
    slug: 'dic-velitas',
    titulo: '¿Por qué velitas el 7?',
    portada: '¿Por qué velitas el 7 de diciembre?',
    frases: [
      { txt: '¿Por qué todo el país prende velitas el 7 de diciembre?', voz: '¿Por qué todo el país prende velitas el siete de diciembre?', clave: 'velitas', escena: { tipo: 'velas', n: 7 },
        tomas: ['general push', { s: 'detalle crash', at: 0.55 }] },
      { txt: 'Casi todos creen que es solo para arrancar la Navidad.', clave: 'Navidad', escena: { tipo: 'pregunta', valor: '¿NAVIDAD?' },
        tomas: [{ s: 'medio push', trans: 'whip' }, 'detalle pull'] },
      { txt: 'Pero la historia empieza en Roma, en 1854.', voz: 'Pero la historia empieza en Roma, en mil ochocientos cincuenta y cuatro.', clave: 'Roma', escena: { tipo: 'roma', nota: 'Roma · 1854' },
        tomas: [{ s: 'general down', trans: 'fundido' }, 'arriba push', { s: 'detalle crash', escena: { tipo: 'calendario', mes: 'DICIEMBRE', dia: 8, anio: '1854' } }] },
      { txt: 'El 8 de diciembre, el papa Pío IX declaró el dogma de la Inmaculada Concepción.', voz: 'El ocho de diciembre, el papa Pío Noveno declaró el dogma de la Inmaculada Concepción.', clave: 'Inmaculada', escena: { tipo: 'pergamino', lineas: ['INEFFABILIS DEUS', 'Inmaculada Concepción', '8 · XII · 1854'], nota: 'bula Ineffabilis Deus, Pío IX (1854)' },
        tomas: ['general push', 'detalle panR', 'medio pull'] },
      { txt: 'Y la noche antes, los fieles lo esperaron con velas encendidas.', clave: 'velas', escena: { tipo: 'velas', n: 5 },
        tomas: ['medio push', 'detalle panL'] },
      { txt: 'Por eso son el 7: es la víspera de la fiesta.', voz: 'Por eso son el siete: es la víspera de la fiesta.', clave: 'víspera', escena: { tipo: 'calendario', dia: 7, a: 8, nota: 'la noche del 7 → la fiesta del 8' },
        tomas: ['medio push', 'detalle crash'] },
      { txt: 'Dato loco: nadie sabe con certeza cómo llegó la costumbre a Colombia.', clave: 'nadie', escena: { tipo: 'pregunta', valor: '¿CÓMO?' },
        tomas: [{ s: 'medio shake', trans: 'whip' }, 'detalle push', 'general pull'] },
      { txt: '¿En tu casa a qué hora prenden las velitas? Comenta.', clave: 'Comenta', escena: { tipo: 'cierre', cta: '¿A qué hora prenden las velitas en tu casa?' },
        tomas: ['medio push', 'general pull'] },
    ],
    caption: '¿Por qué prendemos velitas el 7 de diciembre y no el 8? 🕯️\n\nEl 8 de diciembre de 1854 el papa Pío IX declaró el dogma de la Inmaculada Concepción, y la noche anterior se volvió la víspera de la fiesta. Lo curioso: nadie tiene documentado cómo llegó exactamente la costumbre de las velitas a Colombia.\n\n¿En tu casa a qué hora las prenden? Te leo 👇\n\nSerie "¿Por qué en diciembre…?" · Ep. 1',
    hashtags: '#DiaDeVelitas #Velitas #Diciembre #Navidad #Colombia #DatosCuriosos #SabiasQue #Tradiciones #PlataConPatas',
    fuentes: ['Pío IX, bula Ineffabilis Deus, 8 dic. 1854 (vatican.va)', 'ACI Prensa: "La noche de las velitas, la fiesta de Colombia por la Inmaculada"', 'Alcaldía de Bogotá: origen del Día de Velitas'],
  };
  if (typeof module !== 'undefined') module.exports = GUION; else globalThis.GUION = GUION;
})();
