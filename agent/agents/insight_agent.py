from agents.base_agent import BaseAgent

class InsightAgent(BaseAgent):
    """Agent specialized in creating insights for the user based on the analysis, the user's question and the data"""
    
    def __init__(self):
        """Initialize the insight agent."""
        super().__init__(name="insight_agent", tools=[])
    
def create_insight_agent():
    """Factory function to create and configure an insight agent."""
    agent = InsightAgent()
    return agent.create()