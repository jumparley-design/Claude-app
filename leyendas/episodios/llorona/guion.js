// GUION — Leyendas de Latinoamérica · Ep. 1: La Llorona
// Cada frase = un plano. `voz` = cómo se dice en ElevenLabs (si difiere del subtítulo). `clave` = palabra en amarillo.
(function () {
  const GUION = {
    slug: 'llorona',
    ep: 1,
    titulo: 'LA LLORONA',
    siguiente: 'EL SILBÓN',
    portada: 'Si escuchas un llanto cerca del río... no mires.',
    frases: [
      { txt: 'Si escuchas un llanto cerca del río... no mires.', clave: 'mires', plano: 'aparicion' },
      { txt: 'Cuentan que hace mucho tiempo, en un pueblo junto al río, vivía una mujer llamada María.', clave: 'María', plano: 'pueblo' },
      { txt: 'Era tan hermosa que todo el pueblo hablaba de ella.', clave: 'hermosa', plano: 'maria' },
      { txt: 'Se enamoró de un hombre que le prometió quedarse para siempre.', clave: 'siempre', plano: 'pareja' },
      { txt: 'Tuvieron dos hijos... pero un día, él se fue y no volvió.', clave: 'volvió', plano: 'camino' },
      { txt: 'Dicen que María, ciega de dolor, llevó a sus hijos al río.', clave: 'río', plano: 'rio_noche' },
      { txt: 'Y el agua se los llevó.', clave: 'agua', plano: 'agua' },
      { txt: 'Cuando entendió lo que había hecho, los buscó toda la noche gritando.', clave: 'gritando', plano: 'busqueda' },
      { txt: 'Nunca los encontró.', clave: 'Nunca', plano: 'nunca' },
      { txt: 'Desde entonces, su alma vaga por los ríos, vestida de blanco...', clave: 'blanco', plano: 'alma' },
      { txt: 'llorando: ¡Ay, mis hijos!', voz: 'llorando... ¡Aaay, mis hijos!', clave: 'hijos', plano: 'grito' },
      { txt: 'Y si encuentra a un niño cerca del agua de noche... se lo lleva.', clave: 'lleva', plano: 'ventana' },
      { txt: 'Por eso, en los pueblos, las abuelas siempre dicen: no vayas al río de noche.', clave: 'noche', plano: 'abuela' },
      { txt: '¿Qué leyenda te contaban en tu pueblo? Comenta.', clave: 'Comenta', plano: 'cierre' },
    ],
    caption: 'Si escuchas un llanto cerca del río… no mires. 🌙\n\nLa Llorona es una de las leyendas más contadas de Latinoamérica: de México a la Patagonia, cada pueblo tiene su versión. Esta es la que nos contaban a nosotros.\n\n¿Qué leyenda te contaban en tu pueblo? Te leo en los comentarios y la más votada puede ser un episodio 👇\n\nEp. 2: El Silbón. Síguenos para no perdértelo.',
    hashtags: '#leyendas #lallorona #leyendaslatinoamericanas #terror #historiasdeterror #mitos #folclor #colombia #mexico #latinoamerica #animacion #reels',
    fuentes: ['Tradición oral latinoamericana (relato de dominio público; versiones de México, Colombia y Centroamérica).'],
  };
  if (typeof module !== 'undefined') module.exports = GUION; else globalThis.GUION = GUION;
})();
