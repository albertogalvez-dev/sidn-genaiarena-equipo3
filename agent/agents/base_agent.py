"""
Base agent class with common functionality for all specialized agents.
"""
import os
import yaml
from typing import List, Optional, Dict, Any
from langchain_core.tools import Tool
from langchain.agents import create_agent

from core.model import get_llm_client

class BaseAgent:
    """Base class for all agents."""
    
    def __init__(self, name: str, tools: Optional[List[Tool]] = None):
        """
        Initialize a base agent.
        
        Args:
            name: Agent name identifier
            tools: Optional list of tools for the agent
        """
        self.name = name
        self.tools = tools or []
        self.config = self._load_config()
        self.prompt = self.config["subagents"].get(name, {}).get("prompt", "") if self.name != "supervisor" else self.config["supervisor"].get("prompt", "")
        
    def _load_config(self) -> Dict[str, Any]:
        """Load configuration from settings.yaml."""
        config_path = os.path.join(
            os.path.dirname(os.path.dirname(__file__)), 
            "config", 
            "settings.yaml"
        )
        with open(config_path, "r") as f:
            return yaml.safe_load(f)
    
    def create(self):
        """
        Create and return a LangGraph agent.
        
        Returns:
            LangGraph agent instance
        """
        llm = get_llm_client(self.tools)
        
        return create_agent(
            model=llm,
            tools=self.tools,
            name=self.name,
            system_prompt=self.prompt
        )