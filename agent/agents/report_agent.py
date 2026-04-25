from agents.base_agent import BaseAgent

class ReportAgent(BaseAgent):
    """Agent specialized in creating a report based on the analysis and the user's question"""
    
    def __init__(self):
        """Initialize the report agent."""
        super().__init__(name="report_agent", tools=[])
    
def create_report_agent():
    """Factory function to create and configure an report agent."""
    agent = ReportAgent()
    return agent.create()