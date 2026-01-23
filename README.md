
# 🧬 AgentEvolver Dashboard

**Next-Generation MLOps & Observability for Autonomous AI Agents.**

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Status](https://img.shields.io/badge/status-active-success.svg) ![Tech](https://img.shields.io/badge/tech-React%20%7C%20FastAPI%20%7C%20Gemini-violet)

AgentEvolver Dashboard is a modern, high-performance interface designed to bridge the gap between complex evolutionary training frameworks (like **ModelScope AgentEvolver**) and human operators. It provides a unified control center for configuring, training, monitoring, and interacting with evolving large language model (LLM) agents.

Whether you are running Genetic Algorithms on agent prompts, fine-tuning via GRPO, or generating multimodal assets, this dashboard puts control at your fingertips.

---

## ✨ Key Features

### 🧠 Advanced Agent Training
- **Evolutionary Strategies:** Native support for configuring Genetic Algorithms (GA) and Evolutionary Strategies (ES). Tweak population sizes, mutation rates, and crossover probabilities directly from the UI.
- **AutoTrain Pipeline:** A wizard-style interface to set up Supervised Fine-Tuning (SFT), DPO, or Evolution tasks. Support for ingesting data from local files, web scraping, or HuggingFace.
- **Real-time Metrics:** Monitor Reward, Success Rate, and Loss curves with live updates via WebSockets.

### 💎 Gemini & Multimodal Integration
- **Deep Reasoning:** Visualize the agent's "thought process" using the **Agent MRI** component (powered by Gemini 3 Thinking Mode).
- **Generative Media:** Create and manage assets using **Veo** (Video) and **Imagen/Gemini** (Image).
- **Live Voice Interaction:** Real-time, low-latency voice conversation with agents using the Gemini Live API.

### 🕹️ "God Mode" & UX
- **Agent Omnibar:** A natural language command interface that controls the dashboard itself. Tell the system to "Update learning rate and start training," and it executes the config changes automatically.
- **Command Palette (`Cmd+K`):** Rapid keyboard navigation to any view or action.
- **Matrix Console:** A cyberpunk-styled log viewer with "Zen Mode" and a real-time Human Feedback slider to inject reward signals manually.

### 🔍 Observability (ReMe)
- **Memory Inspector:** Dive into the agent's episodic memory. Filter trajectories by success/failure and analyze self-reflections to understand *why* an agent made a specific decision.

---

## 🛠️ Technical Architecture

This project is built as a **Client-Server** architecture designed for modularity and ease of deployment.

### Frontend
- **Framework:** React 19 (via ES Modules).
- **Styling:** Tailwind CSS (Dark Mode native).
- **Visualization:** Recharts for metrics, Lucide for iconography.
- **AI Integration:** Google GenAI SDK for client-side chat and media generation.
- **State:** Local state management with simulated backend fallback for offline demos.

### Backend
- **Server:** Python FastAPI (Async).
- **Communication:** WebSockets (`/ws/logs`) for real-time telemetry and HTTP REST endpoints for control.
- **Core Logic:** `agent_core.py` acts as the orchestrator, simulating the training loop and interfacing with the file system.
- **Integration:** Designed to wrap `modelscope` and `agent-evolver` python libraries.

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.9+**
- **Node.js** (Optional, only if you prefer serving frontend via npm/serve, otherwise any static server works).
- **Google Cloud API Key** (Required for Chat, Media, and Live features).

### 1. Backend Setup

The backend handles configuration storage and training process simulation.

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup

The frontend is built using standard ES modules and can be served by any static file server.

**Option A (Python):**
```bash
# From the root directory
python -m http.server 3000
```

**Option B (Node/Serve):**
```bash
npx serve .
```

### 3. Access the Dashboard
Open your browser and navigate to `http://localhost:3000` (or the port provided by your static server).

> **Note:** On first load, the app defaults to "Simulation Mode" if it cannot detect the backend at port 8000. You can toggle this via the "Connected/Disconnected" badge in the top right.

---

## 📖 Usage Guide

### Configuring an Experiment
1. Navigate to **Configuration** (or press `Cmd+K` -> `Go to Configuration`).
2. Select a preset (e.g., "AgriTech" or "Retro Gaming").
3. Switch Mode to **"Full AgentEvolver"**.
4. Adjust **Evolutionary Hyperparameters** (Population Size, Mutation Rate).
5. Click **Save Changes**.

### Controlling via Omnibar
1. Look for the floating **CPU icon** in the bottom right.
2. Click it to open the **Agent Omnibar**.
3. Type a command like: *"Switch to the logs view and clear the console."*
4. Watch the agent execute your UI commands.

### Human-in-the-Loop Training
1. Go to the **Live Logs** or **Dashboard** view.
2. While training is running (Simulated), use the **Human Reward Slider** in the log console header.
3. Slide right to give positive reinforcement (+1.0) or left for negative (-1.0).
4. The backend logs this as a `HUMAN_FEEDBACK` event, which the AgentEvolver framework uses to adjust policy.

---

## ⚠️ Current Limitations

*   **Training Simulation:** The current `server.py` simulates the training loop (printing logs and metrics) rather than running actual GPU-intensive training. This is designed to allow UI development and logic testing without requiring a GPU cluster.
*   **Persistence:** Configuration is saved to local YAML files (`examples/train-basic.yaml`). Database integration is planned for future versions.

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:
1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes.
4.  Open a Pull Request.

## 📄 License

Distributed under the MIT License.
