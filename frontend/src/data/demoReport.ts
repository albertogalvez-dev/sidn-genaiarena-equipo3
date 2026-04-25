/**
 * Contenido del informe ejecutivo semanal en formato estructurado.
 *
 * Por ahora es mockup hardcodeado a partir del .md que prepara el agente de
 * IA (ver docs internos). Cuando el agente exponga un endpoint que devuelva
 * el informe serializado por semana, este archivo se reemplaza por ese fetch
 * y el render se mantiene igual (solo cambia la fuente de datos).
 *
 * El shape se diseña para que cada sección pueda evolucionar por separado:
 * el agente puede cambiar el texto del resumen sin tocar los hallazgos, o
 * añadir/quitar competidores sin romper la maqueta.
 */

export type ChannelData = {
  /** Nombre del canal (SEO, Facebook, Instagram, LinkedIn, TikTok, YouTube). */
  channel: string
  /** Descripción corta con métricas y foco estratégico. */
  detail: string
}

export type CompetitorBreakdown = {
  /** ID en el registry de clientes (bbva, caixabank, sabadell, santander). */
  clientId: string
  /** Nombre visible si difiere del registry. */
  name: string
  /** Análisis por canal digital. */
  channels: ChannelData[]
}

export type KeyFinding = {
  /** Título corto del hallazgo (ej. "Brecha en SEO"). */
  title: string
  /** Descripción detallada. */
  detail: string
}

export type Recommendation = {
  /** Acción principal. */
  title: string
  /** Descripción con contexto y pasos concretos. */
  detail: string
}

export type DemoReport = {
  /** Título visible (por semana). Se compone en la página. */
  summary: string
  findings: KeyFinding[]
  competitors: CompetitorBreakdown[]
  conclusions: string
  recommendations: Recommendation[]
}

/**
 * Informe demo para la semana del 20-26 de abril de 2026 (contexto BBVA).
 * Fuente: `docs/demo_reporte.md` entregado por el agente.
 */
export const DEMO_REPORT: DemoReport = {
  summary:
    'El análisis de la estrategia digital de los competidores (BBVA, CaixaBank, Banco Sabadell y Banco Santander) revela un panorama dominado por BBVA y CaixaBank, quienes lideran en visibilidad orgánica (SEO) y tráfico web. La estrategia general del sector se apoya fuertemente en el contenido de video, especialmente en formatos cortos (TikTok) y educativos (YouTube), para alcanzar a audiencias masivas. Se observa una táctica deliberada de segmentación de audiencias por plataforma, adaptando el mensaje a perfiles específicos como PYMES o autónomos. Finalmente, LinkedIn emerge como una plataforma con bajo rendimiento en engagement para todos los actores, lo que representa una oportunidad estratégica para diferenciarse a través de un enfoque de liderazgo de opinión.',
  findings: [
    {
      title: 'Brecha en SEO',
      detail:
        'Existe una diferencia notable en la visibilidad de búsqueda orgánica. BBVA y CaixaBank capturan una mayor cuota de mercado gracias a una inversión sostenida en SEO, evidenciada por su alto número de palabras clave posicionadas y dominios de referencia, lo que les confiere una mayor autoridad.',
    },
    {
      title: 'Dominio del Video',
      detail:
        'El formato de video es el más efectivo para generar alcance y atención. Los videos cortos en TikTok y los tutoriales en YouTube registran las métricas de visualización más altas, demostrando la preferencia de la audiencia por el contenido visual, dinámico y educativo.',
    },
    {
      title: 'Segmentación Estratégica',
      detail:
        'Los competidores no utilizan una comunicación genérica, sino que adaptan sus mensajes a segmentos de audiencia específicos en cada red social. Esta táctica busca maximizar la relevancia y la conexión con diferentes perfiles de cliente, desde familias hasta PYMES.',
    },
    {
      title: 'Oportunidad en LinkedIn',
      detail:
        'La plataforma profesional muestra un engagement consistentemente bajo para todos los bancos analizados. El contenido actual, a menudo corporativo, no resuena con una audiencia que busca valor, insights de industria y desarrollo profesional, creando una oportunidad para quien logre llenar ese vacío.',
    },
  ],
  competitors: [
    {
      clientId: 'bbva',
      name: 'BBVA',
      channels: [
        { channel: 'SEO', detail: 'Fuerte liderazgo con 1.487 palabras clave orgánicas, 21.886 de tráfico orgánico y 2.133 dominios de referencia.' },
        { channel: 'Facebook', detail: 'Enfocado en PYMES (atención al cliente), con 151 likes y 14 comentarios.' },
        { channel: 'Instagram', detail: 'Dirigido a PYMES (tarjetas), logrando 221 likes y 13 comentarios.' },
        { channel: 'LinkedIn', detail: 'Posicionamiento en sostenibilidad, con 97 likes y 16 comentarios.' },
        { channel: 'TikTok', detail: 'Videos sobre seguridad digital con alto alcance (3.621 visualizaciones, 268 likes).' },
        { channel: 'YouTube', detail: 'Consejos de ahorro para clientes (1.921 visualizaciones, 9 suscriptores nuevos).' },
      ],
    },
    {
      clientId: 'caixabank',
      name: 'CaixaBank',
      channels: [
        { channel: 'SEO', detail: 'Líder en tráfico orgánico (24.863) y palabras clave (1.541), aunque con menos dominios de referencia (1.739) que BBVA.' },
        { channel: 'Facebook', detail: 'Enfocado en autónomos (ahorro), con 87 likes y 6 comentarios.' },
        { channel: 'Instagram', detail: 'Dirigido a autónomos (atención al cliente), con 141 likes y 15 comentarios.' },
        { channel: 'LinkedIn', detail: 'Contenido sobre tarjetas para impulsar la adopción digital, con 65 likes y 8 comentarios.' },
        { channel: 'TikTok', detail: 'Videos sobre sostenibilidad, logrando 3.302 visualizaciones y 164 likes.' },
        { channel: 'YouTube', detail: 'Su video sobre seguridad digital fue el más visto de la muestra (3.691 visualizaciones).' },
      ],
    },
    {
      clientId: 'sabadell',
      name: 'Banco Sabadell',
      channels: [
        { channel: 'SEO', detail: 'Rendimiento moderado con 758 palabras clave y 11.756 de tráfico orgánico.' },
        { channel: 'Facebook', detail: 'Contenido sobre seguridad para equipos financieros (123 likes, 4 comentarios).' },
        { channel: 'Instagram', detail: 'Publicaciones sobre ahorro para equipos financieros (172 likes, 7 comentarios).' },
        { channel: 'LinkedIn', detail: 'Contenido sobre atención al cliente con bajo engagement (63 likes, 8 comentarios).' },
        { channel: 'TikTok', detail: 'Videos sobre tarjetas para captación (1.109 visualizaciones, 250 likes).' },
        { channel: 'YouTube', detail: 'Consejos sobre sostenibilidad con buen alcance (1.934 visualizaciones) pero baja ganancia de suscriptores (1).' },
      ],
    },
    {
      clientId: 'santander',
      name: 'Banco Santander',
      channels: [
        { channel: 'SEO', detail: 'El rendimiento más bajo del grupo con 747 palabras clave y 11.799 de tráfico orgánico.' },
        { channel: 'Facebook', detail: 'Contenido sobre sostenibilidad para familias (104 likes, 12 comentarios).' },
        { channel: 'Instagram', detail: 'Publicaciones sobre seguridad digital para familias (115 likes, 12 comentarios).' },
        { channel: 'LinkedIn', detail: 'Contenido sobre ahorro con engagement moderado (87 likes, 12 comentarios).' },
        { channel: 'TikTok', detail: 'Videos sobre atención al cliente con buen alcance (2.166 visualizaciones, 193 likes).' },
        { channel: 'YouTube', detail: 'Consejos sobre tarjetas con buen rendimiento (1.729 visualizaciones, 7 suscriptores nuevos).' },
      ],
    },
  ],
  conclusions:
    'La estrategia digital en el sector bancario es altamente competitiva, con BBVA y CaixaBank marcando el paso en visibilidad online. El éxito no depende de una única plataforma, sino de una estrategia integrada que combina una base sólida de SEO con una producción de contenido relevante y adaptado a cada canal. El video se consolida como el formato rey para el alcance, mientras que la segmentación precisa es clave para la relevancia. La debilidad generalizada en LinkedIn ofrece una ventana clara para la diferenciación estratégica.',
  recommendations: [
    {
      title: 'Cerrar la Brecha de SEO',
      detail:
        'Realizar un análisis de keyword gap contra BBVA y CaixaBank. Priorizar la creación de contenido optimizado y ejecutar una campaña de link building para fortalecer la autoridad del dominio.',
    },
    {
      title: 'Escalar la Producción de Video',
      detail:
        'Aumentar la inversión en contenido audiovisual. Lanzar series de videos cortos (ej. "Tips Financieros en 60 segundos") para TikTok/Reels y desarrollar tutoriales en YouTube que expliquen productos de manera simple.',
    },
    {
      title: 'Implementar un Mapeo Audiencia-Plataforma',
      detail:
        'Definir los segmentos de audiencia prioritarios para cada red social y crear una matriz de contenido que asigne temas, formatos y tonos de comunicación específicos para cada combinación.',
    },
    {
      title: 'Desarrollar Liderazgo de Opinión en LinkedIn',
      detail:
        'Lanzar una estrategia de thought leadership con artículos y análisis sobre tendencias del sector firmados por directivos. Crear contenido enfocado en resolver problemas de negocio para diferenciarse del enfoque promocional de la competencia.',
    },
  ],
}
