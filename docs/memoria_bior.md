# BIOR — Memoria del Proyecto
### Hackathon SIDN GenAI Arena · Equipo 3 · Abril 2026

---

## Índice

1. [Portada y Datos Generales](#1-portada-y-datos-generales)
2. [Resumen Ejecutivo](#2-resumen-ejecutivo)
3. [Contexto y Problema](#3-contexto-y-problema)
4. [Objetivos](#4-objetivos)
5. [Alcance y Limitaciones](#5-alcance-y-limitaciones)
6. [Metodología y Arquitectura](#6-metodología-y-arquitectura)
7. [Desarrollo por Fases](#7-desarrollo-por-fases)
8. [Implementación Técnica](#8-implementación-técnica)
9. [Resultados y Validación](#9-resultados-y-validación)
10. [Análisis Crítico y Lecciones Aprendidas](#10-análisis-crítico-y-lecciones-aprendidas)
11. [Plan de Continuidad y Mejoras Futuras](#11-plan-de-continuidad-y-mejoras-futuras)
12. [Presupuesto y Viabilidad Económica](#12-presupuesto-y-viabilidad-económica)
13. [Conclusiones](#13-conclusiones)
14. [Bibliografía y Anexos](#14-bibliografía-y-anexos)

---

## 1. Portada y Datos Generales

| Campo | Valor |
|---|---|
| Nombre del producto | **BIOR** — Binary Oracle Strategy · Benchmarking Inteligente con Observabilidad en Real-time |
| Hackathon | SIDN GenAI Arena |
| Equipo | Equipo 3 |
| Fecha de inicio | 20 de marzo de 2026 |
| Fecha de entrega | 23 de abril de 2026 |
| Duración | 5 semanas |
| Tutores / Mentores | Vanessa Sierra (marketing) · Álvaro Luna (arquitectura técnica) |
| Sector piloto | Banca (BBVA como empresa propia + 3 competidores) |

**Miembros del equipo:**

| Nombre | Área | Sub-equipo |
|---|---|---|
| Ahmed | Ingeniería de Datos e IA | Infraestructura de Datos e IA |
| Sergiu | Inteligencia Artificial y Agentes | Infraestructura de Datos e IA |
| María | Estrategia, Análisis y Dashboards | Estrategia y Análisis de Negocio |
| Adrián | Análisis de Negocio, KPIs y Pitch | Estrategia y Análisis de Negocio |
| Larry | Frontend y Arquitectura de Sistemas | Desarrollo de Sistemas y Front-end |
| Alberto | Frontend y Contenedorización | Desarrollo de Sistemas y Front-end |

**Estructura de sub-equipos:**

- **Estrategia y Análisis de Negocio** (María + Adrián): el puente entre tecnología y mercado. Responsables de la investigación del mercado, selección y valoración de KPIs, arquitectura de visualización en Looker Studio y comunicación estratégica del producto.
- **Infraestructura de Datos e IA** (Ahmed + Sergiu): el motor de BIOR. Responsables de la construcción del pipeline de datos, el sistema multiagente de IA, la generación de datos sintéticos y la coordinación técnica del stack.
- **Desarrollo de Sistemas y Front-end** (Larry + Alberto): responsables de que la potencia de BIOR sea accesible, escalable y visualmente intuitiva. Han liderado el prototipado, el desarrollo del frontend y la contenedorización con Docker.

---

## 2. Resumen Ejecutivo

BIOR es una plataforma de benchmarking competitivo automatizado con Inteligencia Artificial que transforma la sobrecarga de información en ventaja estratégica inmediata.

Conocer a la competencia es una necesidad básica de cualquier equipo de marketing, pero el proceso actual es manual, lento y poco fiable: alguien dedica horas cada semana a revisar webs, redes sociales y contenidos de los competidores para elaborar un informe que ya está desactualizado cuando llega a quien lo necesita. Con el 88 % de los profesionales de marketing usando IA de forma habitual en su trabajo, el research competitivo manual se ha convertido en un cuello de botella que ningún equipo debería seguir soportando.

BIOR resuelve este problema centralizando y correlacionando datos de cuatro ejes críticos — Redes Sociales, Web y SEO, Paid Media, y Contenido y Medios Externos — y convirtiendo esa información en inteligencia estratégica accionable mediante un motor de IA multiagente. El sistema no solo muestra qué ha pasado: explica el porqué y ofrece recomendaciones tácticas concretas.

**Impacto esperado:** reducción de más del 70 % en el tiempo dedicado a preparar benchmarks competitivos, pasando de ~15 horas semanales a menos de 3 horas. El sistema trabaja de forma autónoma mientras el equipo se dedica a otras tareas, entregando inteligencia real cada semana sin intervención manual.

**Modelo de negocio:** Intelligence as a Service (INTaaS). La plataforma es escalable en infraestructura, en número de competidores, en fuentes de datos y en sectores, sin límite teórico en ninguna de esas dimensiones.

---

## 3. Contexto y Problema

### 3.1. El problema: el benchmark competitivo manual ya no es sostenible

El proceso actual de benchmarking competitivo en cualquier equipo de marketing implica que una o varias personas dediquen múltiples horas semanales a revisar manualmente webs, redes sociales y contenidos de los competidores para elaborar un informe que, en el momento en que llega a quien lo necesita, ya está desactualizado.

Este proceso tiene tres fallos estructurales:
- **Es lento:** el tiempo de elaboración consume recursos humanos que podrían dedicarse a tareas de mayor valor estratégico.
- **Es impreciso:** depende de la capacidad de síntesis de quien lo redacta y de las fuentes que tenga a mano.
- **Es reactivo:** captura lo que ya ocurrió, no anticipa movimientos.

### 3.2. Análisis del mercado actual y posicionamiento

Las herramientas existentes en el mercado presentan limitaciones que BIOR aborda directamente:

| Herramienta | Limitación principal |
|---|---|
| Semrush, Ahrefs, Similarweb | Muestran qué ha pasado pero no por qué ni qué hacer — el dato llega sin interpretación estratégica |
| Semrush, Brandwatch, BuzzSumo, Talkwalker | Monitorizan bien una fuente pero no cruzan señales entre canales — SEO, social y medios viven en silos |
| Todas las plataformas | Detectan anomalías pero no las contextualizan con el negocio propio |
| Brandwatch, Semrush, Talkwalker | Generan volúmenes masivos de datos sin filtro de relevancia estratégica — más dashboards, más ruido |
| Brand24, Mention, Talkwalker | Alertan en tiempo real pero de forma reactiva — capturan lo que ya ocurrió |
| Todas las plataformas | El informe final sigue siendo manual — ninguna automatiza la redacción del análisis |
| Crayon, Klue | Orientadas a ventas, no a estrategia de marketing |
| Brandwatch, Talkwalker, Crayon | Precio prohibitivo para agencias medianas sin garantizar mayor valor estratégico |

**El hueco que nadie ha cubierto:**
- Ninguna herramienta actual convierte automáticamente una señal multicanal en un insight accionable con recomendación concreta.
- Ninguna incorpora el contexto estratégico propio de la organización al interpretar los movimientos del competidor.
- Ninguna genera el informe final sin intervención humana significativa.

### 3.3. Propuesta de Valor Diferencial

El valor diferencial de BIOR se articula en cuatro ejes principales:

| Eje | Descripción |
|---|---|
| **Capacidad predictiva** | Evoluciona desde el análisis descriptivo hacia modelos que anticipan tendencias y comportamientos del mercado. |
| **Visión estratégica** | Recomienda acciones alineadas con la información procesada y los objetivos de negocio, identificando ventanas de oportunidad y riesgos. |
| **Eficiencia operativa** | Reduce drásticamente la carga de trabajo manual y los tiempos de análisis, liberando recursos para tareas de mayor valor añadido. |
| **Calidad analítica** | Mejora la precisión y consistencia del análisis competitivo mediante evaluaciones objetivas realizadas por agentes de IA sobre volúmenes de datos inabordables para un equipo humano. |

---

## 4. Objetivos

### 4.1. Objetivo General

Desarrollar en un plazo de un mes (20 de marzo – 23 de abril de 2026) una plataforma de benchmarking automatizado basada en Inteligencia Artificial que centralice el análisis de la estrategia digital de 4 competidores, optimizando la toma de decisiones y reduciendo la carga operativa de análisis en un 70 %.

### 4.2. Objetivos Específicos (SMART)

1. **Automatizar la captura y centralización de métricas** de 4 áreas digitales (Social Media, Web, Paid Media y Medios Externos) de 4 competidores, con una frecuencia de actualización mínima de 24 horas.
2. **Reducir el tiempo de elaboración de informes** comparativos de 15 horas a menos de 3 horas, mediante la generación automática de paneles en el dashboard.
3. **Implementar un agente de IA** que genere automáticamente un resumen semanal con al menos 3 recomendaciones tácticas basadas en cambios detectados en la competencia.
4. **Configurar un sistema de alertas en tiempo real** que notifique ante cualquier cambio en precios o productos en las landing pages de los competidores con un margen de error inferior al 5 %.
5. **Alcanzar un 85 % de fiabilidad** en los análisis de sentimiento sobre menciones y reseñas de los competidores durante los primeros 90 días de uso.
6. **Garantizar una disponibilidad del 99,9 %** (24/7) del Chatbot Consultor Estratégico para resolver consultas de negocio de forma instantánea.

### 4.3. Objetivos a Largo Plazo

- **Análisis Predictivo:** evolucionar la IA para predecir movimientos de la competencia antes de que ocurran.
- **Expansión de Mercado:** escalar la monitorización de 4 a 50+ competidores sin pérdida de rendimiento técnico.
- **Integración CRM:** conectar BIOR con el flujo de ventas interno para medir el impacto directo de la competencia en el funnel propio.
- **Retroalimentación activa:** incorporar un mecanismo por el que los insights generados por la IA alimenten de vuelta al modelo para mejorar la precisión con el tiempo.

---

## 5. Alcance y Limitaciones

### 5.1. Funcionalidades Incluidas

| Funcionalidad | Descripción |
|---|---|
| **Dashboards dinámicos** | Paneles por categoría de KPI que correlacionan métricas de Social Media, SEO, Paid Media y Medios Externos sin necesidad de consultar múltiples fuentes externas |
| **Insights accionables por IA Generativa** | Motor que transforma datos en bruto en recomendaciones estratégicas personalizadas |
| **Sistema de Vigilancia Web** | Monitorización activa de cambios en portales web de los competidores con notificaciones instantáneas ante variaciones comerciales |
| **Análisis de Sentimiento (NLP)** | Procesamiento de lenguaje natural para medir imagen de marca rival y detectar patrones en reseñas |
| **Chatbot Consultor Estratégico 24/7** | Chatbot multiagente accesible desde cualquier dispositivo para consultas en lenguaje natural |

### 5.2. Fuera de Alcance

- **Gestión de publicaciones:** BIOR no es una plataforma de gestión de redes sociales para publicar contenido; se especializa en análisis e inteligencia.
- **Ejecución de campañas de pago:** BIOR ofrece datos para optimizar la inversión, pero no gestiona la configuración de anuncios.
- **Intervención en reputación:** el software detecta crisis pero no interactúa con consumidores ni genera reseñas automatizadas.

### 5.3. Limitaciones Actuales del Prototipo

- El piloto cubre 4 competidores del sector bancario (BBVA, Banco Santander, CaixaBank, Banco Sabadell).
- Una parte de los datos de fuentes que requieren permisos de API de producción o acceso de pago fue reemplazada por datos sintéticos realistas para poder estresar y validar el pipeline completo.
- El sistema de alertas push está diseñado pero se encuentra en fase de prototipo.

---

## 6. Metodología y Arquitectura

### 6.1. Filosofía del Proyecto: Intelligence as a Service (INTaaS)

BIOR no ofrece software ni infraestructura: ofrece inteligencia como servicio. El diseño es cloud-native desde el primer día y está pensado para escalar sin límite teórico en tres dimensiones:

- **Fuentes de datos:** cualquier API, scraper o conector puede añadirse al pipeline de ingesta.
- **Competidores:** el número de entidades monitorizadas solo está limitado por el plan de servicio, no por la arquitectura.
- **Sectores:** todos los KPIs base son transversales a cualquier industria; los KPIs específicos por sector se añaden en el backend y se reflejan automáticamente en el frontend.

### 6.2. Stack Tecnológico

| Capa | Tecnología |
|---|---|
| **Infraestructura como Código** | Terraform (Google provider) |
| **Nube** | Google Cloud Platform (GCP) — región principal: `europe-southwest1` (Madrid) |
| **Ingesta de datos** | Python · dlt (data load tool) · APIs oficiales · Scrapers propios |
| **Almacenamiento en crudo** | Google Cloud Storage (bucket de landing) |
| **Data Warehouse** | BigQuery — arquitectura medallion |
| **Transformación de datos** | dbt (data build tool) |
| **Embeddings y búsqueda vectorial** | Vertex AI Embeddings · BigQuery vector store |
| **Capa de IA — Agentes** | LangGraph · LangChain · Gemini (Vertex AI) |
| **Backend de la API** | FastAPI · Python · Cloud Run |
| **Frontend** | Next.js (React) · TypeScript · Docker |
| **Visualización** | Looker Studio (dashboards embebidos en el frontend) |
| **Contenedorización** | Docker (un Dockerfile por servicio: ingesta, agente, frontend) |
| **Secrets** | Google Secret Manager |

### 6.3. Flujo de Datos End-to-End

```
Fuentes externas
(APIs / Scrapers / CSVs)
        │
        ▼
  GCS Landing Bucket
  (almacenamiento crudo antes de transformar)
        │
        ▼
  BigQuery — dev_raw_competitor_data
  (18 tablas, una por fuente)
  [dlt gestiona el schema automáticamente]
        │
        ▼
  dbt staging layer — dev_staging
  (limpieza, tipado, normalización de campos)
        │
        ▼
  dbt tools layer — dev_staging_tools
  (métricas derivadas y agregaciones intermedias)
        │
        ▼
  dbt marts layer — dev_marts
  (6 marts de consumo: benchmark semanal, paid media,
   reputación, web/AI, performance, volumen por fuente)
        │
     ┌──┴──────────────┐
     ▼                 ▼
Looker Studio      Agentes IA
(dashboards)      (FastAPI / Cloud Run)
     │                 │
     └────────┬────────┘
              ▼
        Frontend Next.js
        (interfaz de usuario final)
```

---

## 7. Desarrollo por Fases

El proyecto se desarrolló en 5 semanas en paralelo, con sincronización continua entre parejas de trabajo para garantizar que cada capa del pipeline conectara con la siguiente.

### Semana 1 (20–28 marzo): Cimientos y definición
- Definición de KPIs y fuentes de datos por María y Adrián.
- Setup de infraestructura GCP con Terraform por Ahmed.
- Primeros mockups de dashboard en Canva por María y Adrián.
- Diseño de la arquitectura de datos y tablas raw por Ahmed y Sergiu.

### Semana 2 (29 marzo – 4 abril): Pipeline de ingesta y primeros datos
- Implementación de los conectores de ingesta (APIs + scrapers) por Ahmed.
- Configuración de dlt para carga automática en BigQuery.
- Diseño de modelos dbt staging por Ahmed.
- Primeros prototipos de frontend por Larry y Alberto.

### Semana 3 (5–11 abril): Transformaciones, datos sintéticos y agente inicial
- Modelos dbt completos (staging → tools → marts) por Ahmed.
- Generación del dataset sintético para stress-test del pipeline (18 fuentes × 4 competidores × 52 días).
- Diseño del sistema multiagente con LangGraph por Sergiu.
- Integración de Looker Studio en el frontend por María, Adrián, Larry y Alberto.

### Semana 4 (12–18 abril): Integración y chatbot
- Integración del agente FastAPI con el frontend (chatbot flotante) por Sergiu y Larry.
- Pipeline de embeddings para contexto vectorial del agente.
- Tests de integridad de datos (dbt tests — 62 tests, PASS=100 %).
- Refinamiento de dashboards con datos reales + sintéticos.

### Semana 5 (19–23 abril): Validación final, synthetic benchmarks y preparación del pitch
- Carga de 6 datasets de benchmarking sintético externo en `dev_synthetic_benchmarks`.
- Validación end-to-end del pipeline completo.
- Preparación del pitch por Adrián (+ Ahmed).
- Documentación y memoria.

---

## 8. Implementación Técnica

### 8.1. Infraestructura como Código (Terraform)

Antes de escribir una sola línea de pipeline, toda la infraestructura fue aprovisionada con **Terraform** (Google Cloud provider) de forma declarativa y reproducible. Este enfoque «infrastructure-first» garantiza que cualquier miembro del equipo pueda replicar el entorno completo desde cero con un único `terraform apply`, sin dependencias de configuración manual.

| Recurso | Configuración |
|---|---|
| **GCP Project** | `sidn-test-ahmed` |
| **Región principal** | `europe-southwest1` (Madrid) |
| **Módulos Terraform** | GCS, BigQuery, Cloud Run, IAM, Cloud Scheduler, Secret Manager |
| **Datasets BigQuery** | `dev_raw_competitor_data`, `dev_staging`, `dev_staging_tools`, `dev_marts`, `dev_vector_embeddings`, `dev_synthetic_benchmarks` |
| **Bucket GCS** | Landing zone para datos crudos antes de la ingesta en BigQuery |
| **Secrets** | `newsapi-key`, `apify-api-token`, `semrush-api-key` gestionados en GCP Secret Manager |

La estructura de módulos Terraform (`infra/modules/`) es independiente por capa de servicio, lo que facilita la extensión a nuevas regiones o proyectos sin tocar la lógica de los módulos existentes.

### 8.2. Pipeline de Ingesta

El módulo de ingesta (`ingestion/`) implementa un conector por cada fuente de datos. Cada conector sigue una interfaz base común (`connectors/base.py`) y es registrado en el pipeline central (`pipeline/run.py`). dlt se encarga de gestionar el schema, la deduplicación y la carga incremental en BigQuery.

**Fuentes de datos integradas (18 tablas raw):**

| Categoría | Fuente / Tabla |
|---|---|
| Redes Sociales | `apify_facebook_handle`, `apify_instagram_handle`, `apify_linkedin_handle`, `apify_tiktok_handle`, `apify_youtube_channel`, `x_posts_daily` |
| Web y SEO | `semrush_domain`, `web_page_change_events`, `web_vitals_daily` |
| Paid Media | `google_ads_competitor_daily`, `meta_ads_creatives_daily`, `tiktok_ads_competitor_daily` |
| Contenido | `blog`, `newsapi_query` |
| Reputación | `google_reviews_events`, `trustpilot_reviews_events`, `glassdoor_reviews_events` |
| Visibilidad IA | `llm_visibility_events` |

**Datos sintéticos externos (`dev_synthetic_benchmarks`):**

Para complementar con datos que no están disponibles a través de APIs gratuitas durante el piloto, se cargaron 6 tablas de benchmarking externo:

| Tabla | Filas | Contenido |
|---|---|---|
| `synthetic_ia_ranking` | 224 | Ranking de competitividad por eje (RRSS, SEO, Paid, ORM) |
| `synthetic_keywords_monthly` | 168 | Volumen de búsqueda y posición por keyword mensual |
| `synthetic_llm_visibility` | 1.344 | Citaciones y menciones en modelos de lenguaje |
| `synthetic_rrss_daily` | 1.120 | Métricas diarias de redes sociales por plataforma y región |
| `synthetic_viralidad` | 1.120 | Índice de viralidad y VVR por tipo de contenido |
| `synthetic_web_performance` | 672 | Impresiones, clicks, conversiones, tráfico orgánico/paid por dispositivo |

### 8.3. Transformaciones dbt (Arquitectura Medallion)

El pipeline de transformación sigue una arquitectura medallion de 3 capas:

- **Staging (`dev_staging`):** 19 modelos de limpieza y normalización, uno por tabla raw. Tipado explícito de campos, normalización de nombres de competidores, timestamps en UTC.
- **Tools (`dev_staging_tools`):** Métricas derivadas e indicadores intermedios.
- **Marts (`dev_marts`):** 6 modelos de consumo final:
  - `mrt_competitor_weekly_benchmark` — benchmark semanal por competidor y eje
  - `mrt_paid_media_weekly_benchmark` — inversión estimada y métricas de paid
  - `mrt_reputation_weekly_overview` — reputación y sentimiento
  - `mrt_source_weekly_performance` — performance por fuente
  - `mrt_source_tool_weekly_volume` — volumen de datos por herramienta
  - `mrt_web_ai_weekly_overview` — visibilidad web y en modelos de IA

**Tests de integridad:** 62 tests dbt ejecutados con resultado PASS=100 % en la entrega final.

### 8.4. Sistema Multiagente (LangGraph + Vertex AI / Gemini)

Para poder responder a preguntas complejas en lenguaje natural del usuario final, se diseñó un sistema multiagente con arquitectura supervisor–subagentes usando la librería **LangGraph**.

#### Por qué un sistema multiagente

Los modelos de lenguaje grandes (LLMs) pueden generar respuestas que suenan convincentes pero que no están respaldadas por datos reales — fenómeno conocido como *hallucinations*, derivado del mecanismo de predicción probabilística del siguiente token a partir del contexto previo. Al conectar los agentes directamente a BigQuery mediante consultas SQL, todas las respuestas quedan fundamentadas en los datos reales del sistema.

Adicionalmente, la heterogeneidad y complejidad de las posibles consultas del usuario dificulta la implementación de un flujo secuencial rígido entre agentes. Por este motivo se adoptó una arquitectura de tipo **supervisor–subagentes**, donde un agente central coordina dinámicamente qué subagente debe intervenir en función del estado de la conversación.

#### Por qué LangGraph

LangGraph actúa como capa de orquestación, modelando las interacciones entre agentes como un **grafo de estados dirigido** donde cada nodo encapsula una funcionalidad específica y las transiciones dependen del contexto conversacional. Esto aporta cuatro ventajas clave:

| Ventaja | Descripción |
|---|---|
| **Orquestación dinámica** | El agente supervisor decide en tiempo de ejecución qué subagente interviene, sin un flujo de ejecución fijo. |
| **Gestión del estado** | Mantiene y propaga el contexto entre agentes a lo largo de la conversación, construyendo el conocimiento de forma incremental. |
| **Modularidad y escalabilidad** | Cada agente es un componente independiente — añadir o modificar un agente no afecta al resto del sistema. |
| **Integración nativa con LLMs** | Diseñado específicamente para combinar razonamiento, acceso a herramientas externas (como BigQuery) y generación de texto. |

#### Diseño del sistema: 6 agentes

El sistema está compuesto por un agente supervisor y cinco subagentes especializados:

| Agente | Tipo | Rol |
|---|---|---|
| **Supervisor** | Orquestador | Coordina el flujo de ejecución. Determina qué subagentes invocar en cada etapa según el contexto y los requisitos de la consulta. |
| **BigQuery Agent** | Subagente | Accede a la base de datos: explora el esquema (tablas, columnas, tipos) y ejecuta consultas SQL. Solo permite `SELECT`; valida que no contenga instrucciones destructivas. Genera dinámicamente las consultas necesarias a partir de la pregunta del usuario. |
| **Analysis Agent** | Subagente | Procesa la información recibida del BigQuery Agent y del usuario. Realiza análisis con el nivel de detalle requerido y puede solicitar consultas adicionales a BigQuery para refinar el análisis de forma iterativa. |
| **Insights Agent** | Subagente | Transforma los resultados del análisis en insights accionables, aportando valor mediante la interpretación en contexto competitivo. |
| **Response Agent** | Subagente | Sintetiza la información generada por el resto de agentes produciendo respuestas concisas y adaptadas al contexto conversacional. |
| **Report Agent** | Subagente | Genera informes completos bajo demanda, recopilando la información de la conversación y estructurándola en formato Markdown. |

> **Estado de implementación:** los 6 agentes están completamente operativos en el prototipo. El sistema devuelve insights accionables a través del Insights Agent y puede generar informes estructurados en formato Markdown bajo demanda a través del Report Agent.

#### Ventajas transversales del sistema

- **Data-agnostic:** el sistema puede conectarse a cualquier base de datos integrada en la infraestructura, facilitando la escalabilidad a otros sectores y dominios sin rediseño.
- **Model-agnostic:** permite sustituir el LLM subyacente (actualmente Gemini en Vertex AI) por modelos alternativos para optimizar costes según el caso de uso.

**API del agente:** FastAPI · desplegado en Cloud Run · endpoint `POST /ask` que acepta preguntas en lenguaje natural y devuelve: `answer`, `strategy_suggestions`, `evidence`, `metadata`.

### 8.5. Frontend

La interfaz de usuario se desarrolló con **Next.js (React + TypeScript)** y está contenedorizada con Docker para su despliegue en Cloud Run. Las secciones principales del dashboard son:

- **Overview** — visión general de todos los competidores
- **Redes Sociales** — métricas de engagement, alcance, sentimiento y viralidad
- **Web y SEO** — visibilidad orgánica, keywords, Core Web Vitals, cambios en web
- **Ad / Paid Media** — inversión estimada, CTR, CPC y segmentación
- **Medios Externos** — presencia en medios, reputación, reseñas
- **Recomendaciones** — insights generados por la IA
- **Alertas** — notificaciones ante cambios relevantes en competidores
- **Historial** — acceso a dashboards anteriores

Los dashboards de Looker Studio están embebidos directamente en el frontend mediante `EmbedCard`, de modo que se actualizan automáticamente con cada ciclo de ingesta sin intervención manual.

El chatbot consultor está integrado como un botón flotante accesible desde cualquier página del dashboard, conectado vía API al sistema de agentes en Cloud Run.

---

## 9. Resultados y Validación

### 9.1. Métricas del Pipeline

| Indicador | Valor |
|---|---|
| Tablas raw en BigQuery | 18 |
| Competidores monitorizados | 4 |
| Días de panel de datos sintéticos | 52 (3 marzo – 23 abril 2026) |
| Filas totales en raw (datos sintéticos) | 3.744 (208 por tabla) |
| Modelos dbt completados | 43 |
| Tests dbt ejecutados | 62 — PASS 100 % |
| Tablas de benchmarks externos | 6 (`dev_synthetic_benchmarks`) |
| Filas en benchmarks externos | 4.648 |

### 9.2. Validación de Integridad de Datos

- Todas las 18 tablas raw presentan: 1 fila por competidor × fuente × día, sin duplicados.
- Rango de fechas consistente en todas las tablas: 2026-03-03 a 2026-04-23.
- Panel integrity checks: `bad_panels = 0`.
- Coherencia de event_ids entre fuentes para el mismo competidor y día.

### 9.3. Impacto en Tiempo

| Escenario | Tiempo (estimado) |
|---|---|
| Benchmark manual actual (proceso sin BIOR) | ~15 horas/semana |
| Con BIOR (lectura de dashboards + consulta al chatbot) | < 3 horas/semana |
| Reducción | **> 80 %** |

---

## 10. Análisis Crítico y Lecciones Aprendidas

### 10.1. Desafíos Técnicos

- **Acceso a APIs de producción:** varias plataformas (Meta, TikTok, LinkedIn) requieren acceso de producción que no está disponible en contexto de hackathon. Se resolvió con datos sintéticos realistas que permiten validar el pipeline completo sin comprometer la coherencia analítica.
- **Sincronización del stack:** trabajar en paralelo con 6 personas en capas interdependientes (ingesta → transformación → agente → frontend) requirió contratos de interfaz claros desde el principio y reuniones de sincronización frecuentes.
- **Costes de tokens LLM:** los agentes fueron diseñados para minimizar el consumo de tokens, recuperando solo los datos necesarios de BigQuery antes de llamar al modelo.
- **Calidad de datos sintéticos:** la primera versión generaba patrones repetitivos entre competidores. Se rediseñó el generador con funciones de onda y tendencias específicas por competidor para obtener diferenciación analítica real.

### 10.2. Decisiones de Diseño Relevantes

- **Looker Studio sobre BigQuery** en lugar de herramientas de BI propias: reduce costes de infraestructura y mantiene los dashboards actualizados automáticamente.
- **dlt para ingesta** en lugar de scripts ETL ad hoc: gestión automática de schema, deduplicación y compatibilidad con BigQuery sin configuración manual.
- **LangGraph para agentes** en lugar de un agente único monolítico: permite manejar la complejidad variable de preguntas del usuario con un flujo dinámico y modular.
- **Arquitectura medallion en dbt:** facilita la trazabilidad de los datos desde el raw hasta el mart y permite que cualquier capa sea consumida directamente por el agente o por Looker.

### 10.3. Riesgos y Mitigaciones

| Riesgo | Mitigación |
|---|---|
| Cambios en políticas de Meta, X, TikTok, etc. | Scrapers propios implementados como alternativa a las APIs oficiales |
| Cambios en normativa de privacidad / GDPR | El sistema se centra exclusivamente en datos públicos de empresas y anonimización de reseñas |
| Encarecimiento de tokens de IA generativa | Los agentes están diseñados para usar el mínimo de tokens viable; arquitectura preparada para cambio de modelo |

---

## 11. Plan de Continuidad y Mejoras Futuras

| Acción | Prioridad | Descripción |
|---|---|---|
| Plantillas por sector | Alta | Crear perfiles de KPIs optimizados para Banca, Retail, Hostelería, etc. |
| Análisis predictivo | Alta | Entrenar la IA para detectar patrones y predecir tendencias |
| Expansión de fuentes Marketplace | Media | Amazon, portales inmobiliarios, plataformas de empleo |
| Email Marketing axis | Media | Frecuencia de envío, tono, tipos de contenido y tasas de rebote de la competencia |
| Integración CRM | Media | Conectar BIOR con el flujo de ventas interno |
| Retroalimentación activa | Alta | Los insights generados alimentan de vuelta al modelo para mejorar la precisión |
| Escalar a 50+ competidores | Alta | Sin cambios en la arquitectura — solo configuración |

---

## 12. Presupuesto y Viabilidad Económica

### 12.1. Costes del Proyecto

Los costes de infraestructura GCP incurridos durante el desarrollo del prototipo (período 1–23 de abril de 2026) se detallan a continuación. El total neto fue **€0,00** gracias a los créditos de la cuenta de facturación de desarrollo.

| Servicio GCP | Coste bruto (€) | Créditos aplicados (€) | Coste neto (€) |
|---|---|---|---|
| Vertex AI (Gemini / Embeddings) | 1,36 | −1,36 | 0,00 |
| Dataplex (data lineage / catalog) | 1,01 | −1,01 | 0,00 |
| Cloud Run (agente + frontend) | 0,49 | −0,49 | 0,00 |
| Cloud Storage | 0,00 | — | 0,00 |
| Artifact Registry | 0,00 | — | 0,00 |
| Secret Manager | 0,00 | — | 0,00 |
| **Total** | **2,86** | **−2,86** | **0,00** |

> El coste bruto total del prototipo fue inferior a **3 €** en el período de desarrollo activo. Escalado a producción con datos reales y múltiples clientes, el principal driver de coste sería Vertex AI (tokens LLM) y BigQuery (bytes procesados), ambos con modelos de pago por uso que se mantienen proporcionales al volumen.

### 12.2. Modelo de Precios

BIOR opera bajo un modelo de precios por niveles (freemium → pro → enterprise) que crea la necesidad natural de escalar el plan a medida que las necesidades crecen:

| Plan | Enfoque | Competidores | Frecuencia | Valor añadido |
|---|---|---|---|---|
| **Básico (Freemium)** | Usuarios individuales, startups, pymes | 1 | Semanal | Dashboard básico sin alertas en tiempo real |
| **Pro** | Departamentos de marketing, pymes con presupuesto medio | Hasta 5 | Tiempo real (24/7) | Chatbot multiagente con recomendaciones tácticas |
| **Pro Plus** | Grandes corporaciones, agencias multimarca | Ilimitados | Monitorización crítica instantánea | Motor de análisis predictivo (forecasting) |

### 12.3. Viabilidad Económica

Una empresa media dedica actualmente ~15 horas semanales de su equipo de marketing a benchmarking manual. BIOR reduce este tiempo a menos de 3 horas semanales — un ahorro del 80 % en costes de personal. La capacidad de responder ante cambios de la competencia en minutos (en lugar de días) impacta directamente en la retención de clientes y la facturación mensual.

---

## 13. Conclusiones

BIOR demuestra que es técnicamente viable construir, en cinco semanas y con un equipo de seis personas, una plataforma end-to-end de inteligencia competitiva automatizada que integra ingesta de datos multi-fuente, transformación estructurada en cloud, visualización en dashboards dinámicos y un sistema de agentes de IA capaz de responder preguntas estratégicas en lenguaje natural.

El mayor logro del proyecto no es ninguna tecnología en particular, sino la conexión coherente de todas las capas: los datos viajan desde las fuentes externas hasta la respuesta del chatbot sin intervención manual en ningún punto del pipeline.

La escalabilidad demostrada — añadir un competidor, una fuente o un sector es cuestión de configuración, no de rediseño — valida el modelo INTaaS como propuesta diferencial frente a las herramientas existentes en el mercado.