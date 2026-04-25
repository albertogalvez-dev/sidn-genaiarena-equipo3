from typing import Annotated, TypedDict
from langchain_core.messages import BaseMessage
import operator

class AgentState(TypedDict):
    # Historial de conversación (SE ACUMULA automáticamente)
    messages: Annotated[list[BaseMessage], operator.add]