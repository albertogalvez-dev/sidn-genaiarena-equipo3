from agents.base_agent import BaseAgent

class AnalysisAgent(BaseAgent):
    """Agent specialized in detailed analysis of the results of SQL queries based on user's question"""
    
    def __init__(self):
        """Initialize the analysis agent."""
        super().__init__(name="analysis_agent", tools=[])
    
def create_analysis_agent():
    """Factory function to create and configure an analysis agent."""
    agent = AnalysisAgent()
    return agent.create()