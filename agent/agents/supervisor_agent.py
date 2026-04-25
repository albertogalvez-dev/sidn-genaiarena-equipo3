"""
Supervisor agent to coordinate the workflow between specialized agents.
"""
from langgraph_supervisor import create_supervisor, create_handoff_tool
from core.model import get_llm_client
from agents.base_agent import BaseAgent

# Import all specialized agent factories
from agents.bq_sql_agent import create_bq_sql_agent
from agents.response_agent import create_response_agent
from agents.analysis_agent import create_analysis_agent
from agents.insight_agent import create_insight_agent
from agents.report_agent import create_report_agent


from langgraph.checkpoint.memory import InMemorySaver 


class SupervisorAgent(BaseAgent):
    """Supervisor agent that orchestrates the workflow."""
    
    def __init__(self):
        """Initialize the supervisor agent with handoff tools to other agents."""
        super().__init__(name="supervisor")
        #Checkpointer
        self.checkpointer = InMemorySaver()
        # Create all specialized agents
        self.specialized_agents = {
            "bq_sql_agent": create_bq_sql_agent(),
            "analysis_agent": create_analysis_agent(),
            "response_agent": create_response_agent(),
            "insight_agent": create_insight_agent(),
            "report_agent": create_report_agent(),
        }
        print("Agentes especializados creados")
        # Create handoff tools for each agent
        self.handoff_tools = [
            create_handoff_tool(
                agent_name=name,
                description=f"Transferir al {name.replace('_', ' ').title()}"
            )
            for name in self.specialized_agents.keys()
        ]
        print("Tools modificadas para los agentes creados")
        
    def create(self):
        """
        Create and return the supervisor workflow.
        
        Returns:
            Compiled LangGraph supervisor workflow
        """
        # Create supervisor using the langgraph_supervisor implementation
        supervisor = create_supervisor(
            agents=list(self.specialized_agents.values()),
            model=get_llm_client(self.handoff_tools),
            tools=self.handoff_tools,
            prompt=self.prompt,
            #output_mode="full_history",

        )
        
        return supervisor.compile(name="supervisor_node", checkpointer=self.checkpointer)
        
def create_supervisor_node():
    """Create and return the supervisor node to coordinate all agents."""
    supervisor = SupervisorAgent()
    return supervisor.create()