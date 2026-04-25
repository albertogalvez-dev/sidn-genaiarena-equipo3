from fastapi import FastAPI
from pydantic import BaseModel
from contextlib import asynccontextmanager
from langchain_core.messages import HumanMessage, AIMessage, ToolMessage

from agents.supervisor_agent import create_supervisor_node


def print_event(event):
    for node, data in event.items():
        print(f"\n🧠 Nodo: {node}")

        for msg in data.get("messages", []):

            # Usuario
            if isinstance(msg, HumanMessage):
                print(f"[USER]: {msg.content}")

            # LLM (puede ser function call)
            elif isinstance(msg, AIMessage):
                fc = msg.additional_kwargs.get("function_call")

                if fc:
                    print(f"[{node.upper()} → TOOL]: {fc['name']}")
                    print(f"Args: {fc.get('arguments')}")
                else:
                    print(f"[AI]: {msg.content}")

            # Tool response
            elif isinstance(msg, ToolMessage):
                print(f"[TOOL]: {msg.content}")

        print("-" * 60)


@asynccontextmanager
async def lifespan(app: FastAPI):
    global supervisor_graph

    # 🔥 startup
    supervisor_graph = create_supervisor_node()

    print("Graph compiled and ready")

    yield

    # 🔥 shutdown (opcional)
    supervisor_graph = None
    print("Graph cleaned up")

app = FastAPI(lifespan=lifespan)

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Query(BaseModel):
    input: str
    thread_id: str | None = None


@app.get("/")
def read_root():
    return {"message": "Hello, BIOR_Agent_Backend is live!"}

@app.post("/invoke")
async def invoke(query: Query):
    config = {
        "configurable": {
            "thread_id": query.thread_id or "default"
        }
    }

    result = await supervisor_graph.ainvoke(
        {
            "messages": [
            ("user", query.input)
        ]
        },
        config=config
    )

    print(result)
    return {"result": result['messages'][-1].content[0]['text']} #He añadido [0]['text'] ya que los modelos 2.5 pro o 3+ añaden campos como firma de pensamiento y demás...


#######################DEMO ONLY
import time
import random
# Leer el archivo
pregen_demo_text = """Haz un análisis de sentimiento sobre los comentarios de redes sociales de mis competidores. Ten en cuenta que mi cliente es BBVA
-----------------
Hola, aquí tienes el análisis de sentimiento sobre los comentarios en redes sociales de tus competidores.

El análisis revela una clara diferencia en la percepción online entre los principales bancos competidores. Mientras que algunos enfrentan un desafío reputacional significativo, otros mantienen una posición más equilibrada.

### **Resumen del Análisis por Competidor**

*   **CaixaBank:** Es el competidor con el peor balance. Más de la mitad de sus comentarios (**52.5%**) son negativos, frente a solo un **2.7%** de positivos. Esto indica una crisis de reputación online muy marcada.
*   **Banco Sabadell:** También muestra un sentimiento predominantemente negativo (**39.7%**), superando ampliamente a los comentarios positivos (**4.9%**). La proporción de comentarios negativos es 8 veces mayor que la de los positivos.
*   **Banco Santander:** Mantiene una imagen mucho más equilibrada y genera el mayor volumen de conversación. El sentimiento negativo (**17.2%**) y el positivo (**17.9%**) están prácticamente a la par, con una mayoría de interacciones de carácter neutro.

### **Puntos Clave y Oportunidades para BBVA**

1.  **Oportunidad en la Crisis de la Competencia:** La fuerte insatisfacción de los clientes de **CaixaBank** y **Banco Sabadell** es una oportunidad estratégica. BBVA puede analizar las causas de estas quejas (posibles problemas con la app, comisiones, etc.) para reforzar sus propias fortalezas en esas áreas y comunicarlas de forma proactiva.

2.  **Aprender del Líder en Reputación:** **Banco Santander** gestiona un gran volumen de interacciones manteniendo un equilibrio en el sentimiento. Sería valioso estudiar su estrategia de redes sociales y atención al cliente para identificar buenas prácticas en la gestión de la comunidad online.

3.  **Incentivar la Voz de los Clientes Satisfechos:** El bajo nivel de comentarios positivos de la competencia sugiere que los clientes rara vez usan las redes para elogiar a su banco. BBVA podría diferenciarse lanzando campañas que animen a sus clientes contentos a compartir sus experiencias, mejorando así su imagen de marca de forma orgánica.

4.  **Capitalizar las Interacciones Neutras:** La mayoría de los comentarios en el sector son neutros (informativos o transaccionales). Analizar estas conversaciones de la competencia puede ayudar a BBVA a identificar preguntas frecuentes y necesidades no cubiertas, permitiendo crear contenido útil (tutoriales, FAQs) que mejore la experiencia del cliente.

En resumen, el panorama de la competencia muestra debilidades claras que BBVA puede aprovechar para fortalecer su posicionamiento y reputación online.
-----------------
Perfecto, necesito tener unos insights y recomendaciones a partir de esto
-----------------
Por supuesto. Aquí tienes los insights y recomendaciones clave derivados del análisis de sentimiento de tus competidores:

### **Insights Clave:**

1.  **Crisis Reputacional en la Competencia:** Existe una debilidad muy clara en la reputación online de **CaixaBank** y **Banco Sabadell**. La abrumadora mayoría de sus interacciones son negativas, lo que sugiere problemas de fondo en su servicio o comunicación que BBVA puede capitalizar.
2.  **Gestión de Comunidad de Santander como Modelo:** **Banco Santander** destaca no solo por su gran volumen de interacciones, sino por mantener un equilibrio entre opiniones positivas y negativas. Esto indica una estrategia de gestión de comunidad y atención al cliente en redes sociales que probablemente sea proactiva y eficaz.
3.  **El Cliente Satisfecho No Habla:** El bajo porcentaje de comentarios positivos en dos de los tres competidores analizados revela que los clientes satisfechos no suelen expresarlo públicamente. La conversación en redes sociales está dominada por las quejas y las dudas.
4.  **El Contenido Neutro es una Mina de Datos:** La gran cantidad de comentarios neutros sugiere que muchos clientes usan las redes para consultas informativas o transaccionales. Este tipo de contenido es una fuente de datos muy valiosa para entender las necesidades del día a día del cliente.

### **Recomendaciones Estratégicas para BBVA:**

1.  **Lanzar Campañas de Contraste:**
    *   **Acción:** Identificar las causas más comunes de las quejas hacia CaixaBank y Sabadell (ej. comisiones, mala experiencia con la app, etc.) y diseñar campañas de marketing que resalten las fortalezas de BBVA en esos mismos puntos. El mensaje sería: "Sabemos que esto es un problema en otros bancos, mira cómo lo solucionamos nosotros".
2.  **Optimizar la Gestión de Comunidad:**
    *   **Acción:** Realizar un estudio detallado de la estrategia de redes sociales de Banco Santander. Analizar su tono de comunicación, tiempos de respuesta y cómo gestionan las crisis. Implementar las mejores prácticas detectadas para optimizar la propia estrategia de BBVA.
3.  **Activar a los Clientes Satisfechos (Generar "Social Proof"):**
    *   **Acción:** Crear una campaña para incentivar a los clientes satisfechos de BBVA a dejar reseñas o comentarios positivos. Esto puede hacerse a través de concursos, pequeños reconocimientos o simplemente pidiéndolo en el momento adecuado (ej. tras una interacción de soporte exitosa). El objetivo es contrarrestar la tendencia natural hacia el comentario negativo.
4.  **Crear Contenido Proactivo y de Ayuda:**
    *   **Acción:** Analizar las preguntas y temas recurrentes en los comentarios neutros de la competencia. Utilizar esta información para crear una base de conocimiento sólida en formato de FAQs, vídeo-tutoriales o guías en el blog de BBVA. Esto no solo mejora la experiencia del cliente actual, sino que posiciona a BBVA como una entidad que entiende y anticipa las necesidades de sus usuarios.
-----------------
Ahora genera un reporte en formato markdown sobre todo esto
-----------------
```markdown
# Reporte de Análisis de Sentimiento de la Competencia en Redes Sociales

**Fecha:** 24 de mayo de 2024
**Preparado para:** Cliente (BBVA)

---

### **1. Resumen Ejecutivo**

Este reporte presenta un análisis de sentimiento de los comentarios en redes sociales de tres competidores clave de BBVA: **Banco Santander, Banco Sabadell y CaixaBank**. El objetivo es evaluar la reputación online de estos competidores para identificar oportunidades y riesgos estratégicos para BBVA.

El análisis revela una **oportunidad significativa para BBVA** derivada de la profunda crisis de reputación que enfrentan **CaixaBank** y **Banco Sabadell**, cuyos comentarios negativos superan masivamente a los positivos. En contraste, **Banco Santander** mantiene una posición equilibrada, sirviendo como un modelo de gestión de comunidad a estudiar. Las recomendaciones se centran en capitalizar las debilidades de la competencia, activar a los clientes satisfechos de BBVA y optimizar la estrategia de contenido y gestión de comunidad.

---

### **2. Análisis de Sentimiento de la Competencia**

El análisis se basa en el volumen de comentarios de redes sociales clasificados como Positivos, Negativos o Neutros.

*   **CaixaBank:** Es el competidor con el peor desempeño. Más de la mitad de sus comentarios (**52.5%**) son negativos. Esto indica un problema estructural en la satisfacción de sus clientes.
*   **Banco Sabadell:** Presenta un panorama similar, con un **39.7%** de comentarios negativos frente a solo un 4.9% de positivos. La percepción de la marca en redes es claramente desfavorable.
*   **Banco Santander:** Muestra una salud reputacional mucho más sólida. El volumen de comentarios negativos (**17.2%**) y positivos (**17.9%**) está muy equilibrado, lo que sugiere una gestión de la comunicación eficaz y un nivel de servicio que no genera descontento a gran escala.

#### **Tabla de Distribución de Comentarios**

| Competidor      | Sentimiento | Volumen de Comentarios | % sobre el Total del Competidor |
| --------------- | ----------- | ---------------------- | ------------------------------- |
| **CaixaBank**     | Negativo    | 7,559                  | 52.47%                          |
|                 | Neutro      | 6,461                  | 44.85%                          |
|                 | Positivo    | 385                    | 2.67%                           |
| **Banco Sabadell**| Negativo    | 7,213                  | 39.68%                          |
|                 | Neutro      | 10,072                 | 55.41%                          |
|                 | Positivo    | 893                    | 4.91%                           |
| **Banco Santander**| Negativo    | 4,969                  | 17.17%                          |
|                 | Neutro      | 18,802                 | 64.97%                          |
|                 | Positivo    | 5,170                  | 17.86%                          |

---

### **3. Insights Clave**

1.  **Crisis Reputacional en la Competencia:** CaixaBank y Banco Sabadell sufren una crisis de reputación online. Esto es una debilidad que BBVA puede y debe explotar.
2.  **El Modelo de Santander:** La gestión de comunidad de Banco Santander es un caso de éxito relativo en el sector, logrando equilibrar la balanza en un entorno propenso a la queja.
3.  **El Silencio de los Clientes Satisfechos:** El bajo nivel de sentimiento positivo para dos competidores clave confirma que los clientes contentos rara vez lo expresan de forma proactiva.
4.  **El Valor de lo Neutro:** La gran cantidad de comentarios neutros es una mina de datos para entender las necesidades informacionales y transaccionales de los clientes.

---

### **4. Recomendaciones Estratégicas para BBVA**

1.  **Lanzar Campañas de Contraste:**
    *   **Acción:** Identificar las causas de las quejas hacia la competencia (ej. comisiones, usabilidad de la app) y diseñar campañas de marketing que resalten las fortalezas de BBVA en esos mismos puntos.

2.  **Optimizar la Gestión de Comunidad:**
    *   **Acción:** Estudiar la estrategia de redes sociales de Banco Santander (tono, tiempos de respuesta, gestión de crisis) e implementar las mejores prácticas para optimizar la estrategia de BBVA.

3.  **Activar a los Clientes Satisfechos (Generar "Social Proof"):**
    *   **Acción:** Crear una campaña para incentivar a los clientes de BBVA a compartir sus experiencias positivas a través de concursos, reconocimientos o peticiones directas tras una interacción exitosa.

4.  **Crear Contenido Proactivo y de Ayuda:**
    *   **Acción:** Analizar los temas recurrentes en los comentarios neutros de la competencia para crear contenido útil (FAQs, tutoriales) que posicione a BBVA como una entidad que anticipa las necesidades de sus clientes.

```
"""
# Separar por delimitador
mensajes = [m.strip() for m in pregen_demo_text.split('-----------------') if m.strip()]

# Separar usuario y asistente
mensajes_usuario = mensajes[0::2]
mensajes_asistente = mensajes[1::2]

print("Usuario:")
for m in mensajes_usuario:
    print("-", m)

print("\nAsistente:")
for m in mensajes_asistente:
    print("-", m)

cont_asistente = 0
@app.post("/invoke_demo")
async def invoke_demo(query: Query):
    global cont_asistente
    config = {
        "configurable": {
            "thread_id": query.thread_id or "default"
        }
    }
    time.sleep(random.uniform(1, 4))
    result = mensajes_asistente[cont_asistente]
    cont_asistente += 1

    print(result)
    return {"result": result} #He añadido [0]['text'] ya que los modelos 2.5 pro o 3+ añaden campos como firma de pensamiento y demás...

