import os
import yaml
from typing import List, Optional
from langchain_google_vertexai import ChatVertexAI
from langchain_core.rate_limiters import InMemoryRateLimiter
from langchain_google_genai import ChatGoogleGenerativeAI

rate_limiter = InMemoryRateLimiter(
    requests_per_second=1.0,  # 👈 1 request cada 10 segundos
    check_every_n_seconds=0.1,
    max_bucket_size=1,
)

def load_config():
    """Load configuration from YAML file."""
    config_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "config", "settings.yaml")
    with open(config_path, "r") as f:
        config = yaml.safe_load(f)
    
    # Expand environment variables in config
    #for key, value in config["gcp"].items():
        # if isinstance(value, str) and value.startswith("${") and value.endswith("}"):
        #     env_var = value[2:-1]
        #     config["gcp"][key] = os.getenv(env_var)
    return config
def get_llm_client(tools: Optional[List] = None):
    """
    Get the LLM client with optional tool binding.
    
    Args:
        tools: Optional list of tools to bind to the LLM
        
    Returns:
        LLM client with or without tools
    """
    config = load_config()
    
    base_model = ChatGoogleGenerativeAI(
        model=config['gcp']['model_name'], 
        project=config['gcp']['project_id'],
        #max_retries=5,
        rate_limiter=rate_limiter,
        vertexai=True
        #location=config['gcp']['location']
    )
    
    # Only bind tools if provided
    if tools:
        return base_model.bind_tools(tools)
    
    return base_model