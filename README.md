
# 🧬 AgentEvolver Dashboard

**Next-Generation MLOps & Observability for Autonomous AI Agents.**

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Status](https://img.shields.io/badge/status-active-success.svg) ![Tech](https://img.shields.io/badge/tech-React%20%7C%20FastAPI%20%7C%20Gemini-violet)

AgentEvolver Dashboard is a modern, high-performance interface designed to bridge the gap between complex evolutionary training frameworks (like **ModelScope AgentEvolver**) and human operators. It provides a unified control center for configuring, training, monitoring, and interacting with evolving large language model (LLM) agents.

---

## ✨ Key Features

### 🧠 Advanced Agent Training
- **Evolutionary Strategies:** Native support for configuring Genetic Algorithms (GA) and Evolutionary Strategies (ES).
- **AutoTrain Pipeline:** A wizard-style interface to set up Supervised Fine-Tuning (SFT), DPO, or Evolution tasks.
- **Real-time Metrics:** Monitor Reward, Success Rate, and Loss curves with live updates via WebSockets.
- **Enhanced Status Monitoring:** New visual indicators for system health, backend connection status, and training progress bars.

### 💎 Gemini & Multimodal Integration
- **Deep Reasoning:** Visualize the agent's "thought process" using the **Agent MRI** component (powered by Gemini 3 Thinking Mode).
- **Generative Media:** Create and manage assets using **Veo** (Video) and **Imagen/Gemini** (Image).
- **Live Voice Interaction:** Real-time, low-latency voice conversation with agents using the Gemini Live API.

### 🕹️ "God Mode" & UX
- **Agent Omnibar:** A natural language command interface that controls the dashboard itself. Now features organized configuration groups ("Core Intelligence", "Operational Parameters") with detailed tooltips.
- **Matrix Console:** A cyberpunk-styled log viewer with "Zen Mode" and a real-time Human Feedback slider.

### 💾 Persistence & Docker
- **SQLite Integration:** All configurations and agent memories are now persisted in a local SQLite database (`agent_evolver.db`).
- **Containerized Deployment:** Fully dockerized for easy deployment.

---

## 🛠️ Technical Architecture

### Frontend
- **Framework:** React 19 (via ES Modules).
- **State:** Hybrid State (Local + Backend Synced).

### Backend
- **Server:** Python FastAPI (Async).
- **Database:** SQLite (Embedded).
- **Integration:** Wraps `modelscope` and `agent-evolver` python libraries.

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.9+** or **Docker**
- **Google Cloud API Key** (Required for Chat, Media, and Live features).

### ⚡ Quick Start (Windows)
We provide a unified launcher script for Windows users that handles virtual environment creation, dependency installation, and server startup automatically.

1. Double-click `start.bat`.
2. Follow the prompt to enter your Google Cloud API Key (optional but recommended).
3. The server will start, and the dashboard will be accessible at `http://localhost:8000`.

### 🐳 Option A: Docker (Cross-Platform)

Run the entire stack (Frontend + Backend + DB) with a single command.

1. Create a `.env` file (optional) or export your key:
   ```bash
   export API_KEY="your_google_api_key"
   ```

2. Build and Run:
   ```bash
   docker-compose up --build
   ```

3. Access the dashboard at `http://localhost:8000`.

### 🛠️ Option B: Manual Setup (Linux/Mac)

1. **Backend Setup**
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn server:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Frontend Setup**
   Since the backend is configured to serve static files from the root:
   *   Simply navigate to `http://localhost:8000` to see the app.
   *   Alternatively, you can serve the frontend separately using `npx serve .` (defaults to port 3000).

---

## 📖 Usage Guide

### Configuring an Experiment
1. Navigate to **Configuration**.
2. Select a preset (e.g., "AgriTech").
3. Click **Save Changes**. This persists the config to the SQLite database.

### Human-in-the-Loop Training
1. Go to the **Live Logs** or **Dashboard** view.
2. While training is running, use the **Human Reward Slider**.
3. Feedback is stored in the database for RLHF fine-tuning.

### Agent Interactions
1. Open the **Chat & Tools** view or click the **Omnibar** (Processor Icon).
2. Use natural language to command the dashboard (e.g., *"Set learning rate to 0.005 and start training"*).
3. The Agent Brain (powered by Gemini/OpenAI/Local) will execute dashboard actions on your behalf.

---

## 🤝 Contributing

1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes.
4.  Open a Pull Request.

## 📄 License

Distributed under the MIT License.
