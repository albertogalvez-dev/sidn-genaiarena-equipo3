from agents.base_agent import BaseAgent

class ResponseAgent(BaseAgent):
    """Agent specialized in creating a response for the user based on the analysis and the user's question"""
    
    def __init__(self):
        """Initialize the response agent."""
        super().__init__(name="response_agent", tools=[])
    
def create_response_agent():
    """Factory function to create and configure an response agent."""
    agent = ResponseAgent()
    return agent.create()