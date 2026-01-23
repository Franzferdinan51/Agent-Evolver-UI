
import asyncio
import os
import subprocess
import yaml
import logging
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, WebSocket, HTTPException, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Import the new Agent Core
from agent_core import CoreAgentSystem

# Setup Logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AgentEvolverServer")

app = FastAPI(title="AgentEvolver Backend")

# Initialize The Brain
agent_brain = CoreAgentSystem()

# Enable CORS for local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models ---

class TrainingConfig(BaseModel):
    model_name: str
    environment: str
    api_key: Optional[str] = ""
    # LLM Settings
    llm_provider: Optional[str] = "OpenAI"
    llm_base_url: Optional[str] = None
    
    learning_rate: float
    batch_size: int
    epochs: int
    mode: str
    use_reme: bool
    
    # AgentEvolver Specifics
    evolution_strategy: Optional[str] = 'genetic'
    population_size: Optional[int] = 10
    generations: Optional[int] = 5
    mutation_rate: Optional[float] = 0.1
    crossover_rate: Optional[float] = 0.5
    
    # New fields for external apps
    external_api_url: Optional[str] = None
    external_api_token: Optional[str] = None
    # Output
    output_dir: Optional[str] = "./checkpoints"

class AgentInteractRequest(BaseModel):
    query: str
    context_snapshot: Dict[str, Any]

class FeedbackRequest(BaseModel):
    prompt: str
    action: str
    rating: int # 1 or -1

# --- Global State ---
training_process: Optional[subprocess.Popen] = None
log_queue: asyncio.Queue = asyncio.Queue()

# --- Helpers ---

async def stream_subprocess_output(process):
    """Reads stdout from subprocess and puts it into the async queue."""
    try:
        # Note: In production, handle stderr too.
        for line in iter(process.stdout.readline, b''):
            decoded_line = line.decode('utf-8').strip()
            if decoded_line:
                await log_queue.put(f"[STDOUT] {decoded_line}")
    except Exception as e:
        logger.error(f"Stream error: {e}")
    finally:
        await log_queue.put("[SYSTEM] Process finished.")

# --- Endpoints ---

@app.get("/config")
async def get_config():
    """Reads the default YAML config."""
    config_path = "examples/train-basic.yaml"
    if not os.path.exists(config_path):
        # Return default if file missing
        return {
            "model_name": "Qwen2.5-7B",
            "environment": "AppWorld",
            "llm_provider": "OpenAI",
            "learning_rate": 0.0001,
            "batch_size": 32,
            "epochs": 5,
            "mode": "Basic GRPO",
            "use_reme": True,
            "external_api_url": "",
            "external_api_token": "",
            "output_dir": "./checkpoints"
        }
    
    with open(config_path, 'r') as f:
        return yaml.safe_load(f)

@app.post("/config")
async def save_config(config: TrainingConfig):
    """Saves config to YAML."""
    config_path = "examples/train-basic.yaml"
    os.makedirs("examples", exist_ok=True)
    
    # Dump hierarchical YAML for AgentEvolver if mode is full
    config_dict = config.model_dump()
    
    # Enhance structure for integration
    if config.mode == 'Full AgentEvolver':
        enhanced_config = {
            "agent": {
                "model": config.model_name,
                "provider": config.llm_provider,
                "api_key": config.api_key or "${ENV_API_KEY}"
            },
            "evolution": {
                "strategy": config.evolution_strategy,
                "population_size": config.population_size,
                "generations": config.generations,
                "mutation": config.mutation_rate,
                "crossover": config.crossover_rate
            },
            "environment": {
                "name": config.environment,
                "type": "gym-compatible"
            },
            "training": {
                "lr": config.learning_rate,
                "batch": config.batch_size,
                "epochs": config.epochs
            }
        }
        with open(config_path, 'w') as f:
            yaml.dump(enhanced_config, f)
    else:
        with open(config_path, 'w') as f:
            yaml.dump(config_dict, f)
    
    return {"status": "saved", "path": config_path}

@app.post("/start")
async def start_training():
    global training_process
    
    if training_process and training_process.poll() is None:
        raise HTTPException(status_code=400, detail="Training already running")

    # Load current config to pass as environment variables
    config_path = "examples/train-basic.yaml"
    env_vars = os.environ.copy()
    output_dir_arg = "./checkpoints"
    
    mode = "basic"
    pop_size = 10
    generations = 5
    
    if os.path.exists(config_path):
        try:
            with open(config_path, 'r') as f:
                config_data = yaml.safe_load(f)
                
                # Check for hierarchical structure (AgentEvolver mode)
                if "evolution" in config_data:
                    mode = "evolution"
                    pop_size = config_data["evolution"].get("population_size", 10)
                    generations = config_data["evolution"].get("generations", 5)
                    output_dir_arg = config_data.get("output_dir", "./checkpoints") # Might need adjustment based on schema
                else:
                    if config_data.get("external_api_url"):
                        env_vars["EXTERNAL_API_URL"] = config_data["external_api_url"]
                    if config_data.get("external_api_token"):
                        env_vars["EXTERNAL_API_TOKEN"] = config_data["external_api_token"]
                    if config_data.get("output_dir"):
                        output_dir_arg = config_data["output_dir"]
        except Exception as e:
            logger.error(f"Error reading config for env vars: {e}")

    # Standard launcher
    cmd = ["python", "-u", "launcher.py", "--conf", "examples/train-basic.yaml", "--output_dir", output_dir_arg]
    
    # Mocking a script for demonstration if launcher.py doesn't exist
    if not os.path.exists("launcher.py"):
         logger.warning("launcher.py not found, using dummy echo process")
         
         if mode == "evolution":
             # EVOLUTIONARY MOCK
             mock_script = f"""
import time
import os
import random

print('Initializing ModelScope AgentEvolver Framework...')
print('[INFO] Loaded config from examples/train-basic.yaml')
print('[INFO] Evolution Strategy: Genetic Algorithm')
print('[INFO] Population Size: {pop_size}')
print('[INFO] Generations: {generations}')

time.sleep(1)

for gen in range(1, {generations + 1}):
    print(f'\\n--- GENERATION {{gen}}/{generations} ---')
    print(f'[EVOLVE] Mutating population prompts...')
    time.sleep(1)
    
    avg_fitness = 0
    best_fitness = 0
    
    for agent_id in range(1, {pop_size + 1}):
        fitness = random.uniform(0.3, 0.95) + (gen * 0.02)
        fitness = min(fitness, 0.99)
        avg_fitness += fitness
        best_fitness = max(best_fitness, fitness)
        print(f'[EVAL] Agent-{{gen}}-{{agent_id}}: Fitness={{fitness:.4f}} | WinRate={{fitness*100:.1f}}%')
        time.sleep(0.2)
        
    avg_fitness /= {pop_size}
    print(f'[STATS] Gen {{gen}} Summary: Avg Fitness={{avg_fitness:.4f}}, Best={{best_fitness:.4f}}')
    print(f'[SELECT] Selecting top 30% for crossover...')
    
    # Emit metric log for frontend parsing if needed
    print(f'[METRIC] step={{gen*10}} reward={{avg_fitness:.4f}} success={{best_fitness:.2f}}')

print('\\n[INFO] Evolution complete. Best agent saved to {output_dir_arg}/best_model.pt')
"""
         else:
             # STANDARD MOCK
             mock_script = f"""
import time
import os
import sys

print('Initializing AgentEvolver Pipeline (Basic Mode)...')
time.sleep(1)

ext_url = os.environ.get('EXTERNAL_API_URL')
output_dir = '{output_dir_arg}'

print(f'[INFO] Training Output Directory: {{output_dir}}')

print('[INFO] Loading Environment...')
for i in range(1, 101):
    print(f'Step {{i}}: Action reasoning complete. Reward: {{0.5 + (i/200):.4f}}')
    if i % 20 == 0:
        print(f'[INFO] Saving checkpoint to {{output_dir}}/checkpoint-{{i}}')
    time.sleep(0.5)
print('[INFO] Training complete.')
"""
         cmd = ["python", "-u", "-c", mock_script]

    try:
        training_process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT, # Merge stderr into stdout
            bufsize=1, # Line buffered
            env=env_vars
        )
        
        # Start background task to read logs
        asyncio.create_task(stream_subprocess_output(training_process))
        
        return {"status": "started", "pid": training_process.pid}
    except Exception as e:
        logger.error(f"Failed to launch: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/stop")
async def stop_training():
    global training_process
    if training_process and training_process.poll() is None:
        training_process.terminate()
        try:
            training_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            training_process.kill()
        
        await log_queue.put("[SYSTEM] Process terminated by user.")
        return {"status": "stopped"}
    return {"status": "no_process_running"}

# --- AGENT ENDPOINTS ---

@app.post("/agent/interact")
async def agent_interact(req: AgentInteractRequest):
    """
    The Core Agent Endpoint.
    Receives current app state + user query.
    Returns thought process + proposed action.
    """
    try:
        response = agent_brain.reason(req.query, req.context_snapshot)
        return response
    except Exception as e:
        logger.error(f"Agent Logic Error: {e}")
        raise HTTPException(status_code=500, detail="The Agent Brain encountered an error.")

@app.post("/agent/feedback")
async def agent_feedback(req: FeedbackRequest):
    """
    Feedback loop for Self-Training.
    """
    logger.info(f"Received Agent Feedback | Rating: {req.rating} | Action: {req.action}")
    agent_brain.trainer.collect_feedback(req.prompt, req.action, req.rating)
    return {"status": "feedback_recorded"}


@app.websocket("/ws/logs")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Wait for next log line
            line = await log_queue.get()
            await websocket.send_json({
                "timestamp": "now", 
                "level": "INFO", 
                "message": line,
                "id": os.urandom(4).hex()
            })
    except WebSocketDisconnect:
        logger.info("Client disconnected")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
