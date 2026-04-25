import os
import argparse
from typing import Dict, Any
from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, AIMessage, ToolMessage

os.environ["GRPC_VERBOSITY"] = "ERROR"
from agents.supervisor_agent import create_supervisor_node
from core.agent_utils import AgentState
import warnings 
warnings.filterwarnings('ignore')
os.environ["GRPC_VERBOSITY"] = "ERROR"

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

def test(verbose: bool = True) -> Dict[str, Any]:
    """
    Analyze a PCAP file using the LangGraph Supervisor architecture.
    
    Args:
        pcap_path: Path to the PCAP file
        verbose: Whether to print detailed output
        
    Returns:
        Dictionary with the analysis results
    """
    # Create the supervisor agent
    app = create_supervisor_node()
    
    if verbose:
        print(f"\n=== Iniciando test ===\n")

    # Execute the workflow with initial message
    result = app.invoke({
        "messages": [
            {
                "role": "user",
                "content": f"Por favor, accede a la base de datos en BigQuery y haz un resumen de la opinión de todos los competidores en la plataforma glassdoor"
            }
        ]
    })
    #print(result)
    if verbose:
        print("\n===Completado ===\n")
        for message in result["messages"]:
            # Access the message object attributes safely
            if hasattr(message, "type"):
                name = message.type if message.type else "unknown"
            else:
                name = type(message).__name__
                
            # Access the message content
            content = message.content if hasattr(message, "content") else str(message)
            
            # If the message has a specific name, use it
            if hasattr(message, "name") and message.name:
                name = message.name
                
            print(f"[{name}]: {content}")
            print("-" * 80)

    return result

def interactive_chat_stream():
    app = create_supervisor_node()

    print("\n=== Chat en streaming (escribe 'salir' para terminar) ===\n")

    while True:
        user_input = input("Tú: ")

        if user_input.lower() in ["salir", "exit", "quit"]:
            print("Saliendo...")
            break

        print("\n--- ejecución ---\n")

        # Cada evento puede contener distintos nodos/estados
        for event in app.stream(
        {
            "messages": [
                {"role": "user", "content": user_input}
            ]
        },
        config = {"configurable": {"thread_id": "1"}},
        stream_mode="updates"
        ):
            print_event(event)

if __name__ == "__main__":
    #test(True)
    interactive_chat_stream()