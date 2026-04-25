import re
import json
from langchain_core.tools import tool
from google.cloud import bigquery
from agents.base_agent import BaseAgent
from google.cloud import bigquery


def is_safe_query(query: str) -> bool:
    if not query or not isinstance(query, str):
        return False

    # Eliminar comentarios SQL (inline y multilinea)
    query_clean = re.sub(r'--.*?(\n|$)', '', query)
    query_clean = re.sub(r'/\*.*?\*/', '', query_clean, flags=re.DOTALL)

    query_upper = query_clean.upper().strip()

    # Solo permitimos SELECT o WITH (CTEs)
    if not (query_upper.startswith("SELECT") or query_upper.startswith("WITH")):
        return False

    # Palabras peligrosas (más completas)
    forbidden = {
        "INSERT", "UPDATE", "DELETE", "MERGE",
        "CREATE", "DROP", "ALTER", "TRUNCATE",
        "EXEC", "CALL", "GRANT", "REVOKE"
    }

    # Detectar palabras completas (no substrings tipo "selection")
    tokens = set(re.findall(r'\b[A-Z]+\b', query_upper))

    if tokens & forbidden:
        return False

    return True

@tool
def execute_SQL_query_BigQuery(query: str):
    """
    Ejecutará la query SQL en BigQuery, devolviendo el resultado como un string JSON
    
    Args:
        query: Query SQL para BigQuery en formato string. No puede ser otro formato, es solamente un 'str' con la consulta SQL

    Returns:
        JSON string que representa el resultado de la query en BigQuery
    """
    
    if not is_safe_query(query):
        raise ValueError("Unsafe query detected")
    
    client = bigquery.Client()
    try:
      result = client.query_and_wait(query)
      r = [dict(row) for row in result]
      return str(json.dumps(str(r)))
    except Exception as e:
      error_message = f"BigQuery Error: {str(e)}"
      return json.dumps({"BigQuery error": error_message})

class BQ_SQL_agent(BaseAgent):
    """Agent specialized in using BigQuery SQL"""
    
    def __init__(self):
        """Initialize the explainability agent."""
        @tool
        def get_table_names_BigQuery() -> str:
            """
            Usa esta tool para obtener los nombres de las tablas disponibles en el dataset de BigQuery.

            Esta es la forma principal de explorar la base de datos cuando no sabes qué tablas existen.
            Debes utilizarla como primer paso antes de construir consultas si no tienes certeza sobre la estructura del dataset.

            A partir de los nombres de las tablas, podrás inferir su contenido (por ejemplo: "facebook", "ads", "glassdoor", "reviews")
            y decidir qué tablas inspeccionar después usando la tool de schema.

            Returns:
                Lista de nombres de todas las tablas disponibles en el dataset.
            """

            self.config = self._load_config()
            DATASET_ID =  f"{self.config['gcp']['project_id']}.{self.config['gcp']['dataset_name']}"
            client = bigquery.Client()
            schemas = []
            tables = client.list_tables(DATASET_ID)
            
            for table in tables:   
                table_id = f"{table.project}.{table.dataset_id}.{table.table_id}" 
                schemas.append({"table_name": table_id})

            return json.dumps({"tables": schemas}, indent=2)
         
        def get_table_schema_BigQuery(table_name: str):
            """
            Usa esta tool para obtener el schema (nombres de column y tipos) de una tabla del dataset de BigQuery.
            
            Llama a esta tool siempre que necesites saber qué columnas existen en el una tabla del dataset antes de escribir una query SQL.

            Obtiene el schema de la tabla de BigQuery
            
            Args:
                table_name: Nombre de la tabla para la que se devolverá el schema, esto debe incluir el ID completo, con nombre de proyecto, dataset, etc...

            Returns:
                Devuelve el Schema de BigQuery del Dataset en formato JSON
            """
            self.config = self._load_config()
            DATASET_ID =  f"{self.config['gcp']['project_id']}.{self.config['gcp']['dataset_name']}"
            print(DATASET_ID)
            client = bigquery.Client()
            schemas = []
            tables = client.list_tables(DATASET_ID)
            
            for table in tables:
                table_id = f"{table.project}.{table.dataset_id}.{table.table_id}" 
                if table_name == table_id:      
                    table_obj = client.get_table(table_id)
                    schema = [field.to_api_repr() for field in table_obj.schema]
                    schemas.append({"table_name": table_id, "schema": schema})

            return json.dumps({"tables": schemas}, indent=2) 
        #tool
        # def get_schema_from_tables_BigQuery() -> str: 
        #     """
        #         Usa esta tool para obtener el schema (nombres de column y tipos) de las tablas de BigQuery.
                
        #         Llama a esta tool siempre que necesites saber qué tablas y columnas existen en el dataset antes de escribir una query SQL.
        #         No inventes nombres de columnas.

        #         Obtiene el schema de las tablas disponibles en el dataset de BigQuery

        #         Returns:
        #             Devuelve el Schema de BigQuery del Dataset en formato JSON
        #     """
        #     """Retrieves and caches the BigQuery schema for the specified dataset."""
        #     self.config = self._load_config()
        #     DATASET_ID =  f"{self.config['gcp']['project_id']}.{self.config['gcp']['dataset_name']}"
        #     client = bigquery.Client()
        #     schemas = []
        #     tables = client.list_tables(DATASET_ID)
            
        #     for table in tables:      
        #         table_id = f"{table.project}.{table.dataset_id}.{table.table_id}" 
        #         table_obj = client.get_table(table_id)
        #         schema = [field.to_api_repr() for field in table_obj.schema]
        #         schemas.append({"table_name": table_id, "schema": schema})

        #     return json.dumps({"tables": schemas}, indent=2)
        super().__init__(name="bq_sql_agent", tools=[get_table_names_BigQuery, get_table_schema_BigQuery , execute_SQL_query_BigQuery])
def create_bq_sql_agent():
   agent = BQ_SQL_agent()
   return agent.create()
        
    
pass
    