# 🏥 MediAssist AI — Medical Chatbot

A full-stack medical AI chatbot powered by **Groq API** (LLaMA 3.3 70B), built with **Flask**, and deployed with **Docker**. Free deployment on **Render.com**.

---

## 🚀 Features

- 💬 **AI Medical Chat** — Ask health questions, get intelligent responses
- 🔍 **Symptom Checker** — Select symptoms, get AI analysis
- ⚡ **Ultra-fast** — Groq's LPU hardware gives <1s response times
- 🐳 **Docker Ready** — One-command deployment
- 🌐 **Free Hosting** — Deploy on Render.com for free

---

## 📁 Project Structure

```
medical-chatbot/
├── app.py                  # Flask application & API routes
├── requirements.txt        # Python dependencies
├── Dockerfile              # Docker build instructions
├── docker-compose.yml      # Local development with Docker
├── render.yaml             # Render.com deployment config
├── .env.example            # Environment variables template
├── templates/
│   ├── index.html          # Chat page
│   ├── symptoms.html       # Symptom checker page
│   └── about.html          # About page
└── static/
    ├── css/
    │   ├── style.css       # Global styles
    │   ├── chat.css        # Chat page styles
    │   ├── symptoms.css    # Symptom checker styles
    │   └── about.css       # About page styles
    └── js/
        ├── chat.js         # Chat functionality
        └── symptoms.js     # Symptom checker logic
```

---

## ⚙️ Setup Guide

### Step 1: Get Groq API Key (FREE)

1. Go to [https://console.groq.com](https://console.groq.com)
2. Sign up for a free account
3. Click **API Keys** → **Create API Key**
4. Copy your API key

---

### Step 2: Clone & Configure

```bash
# Clone or download the project
cd medical-chatbot

# Copy env file
cp .env.example .env

# Edit .env and add your GROQ_API_KEY
nano .env
```

Your `.env` file:
```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
SECRET_KEY=any-random-string-here
FLASK_ENV=production
```

---

## 🐳 Option A: Run with Docker (Recommended)

```bash
# Build and run with Docker Compose
docker-compose up --build

# Access the app
open http://localhost:5000
```

To run in background:
```bash
docker-compose up -d --build
```

To stop:
```bash
docker-compose down
```

---

## 🐍 Option B: Run Locally (Without Docker)

```bash
# Create virtual environment
python -m venv venv
source venv\Scripts\activate # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the app
python app.py
```

Access at: [http://localhost:5000](http://localhost:5000)

---

## ☁️ Option C: Deploy FREE on Render.com

### Method 1: Using render.yaml (Automatic)

1. Push your code to **GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/medical-chatbot.git
   git push -u origin main
   ```

2. Go to [https://render.com](https://render.com) → Sign up free

3. Click **New** → **Web Service**

4. Connect your GitHub repo

5. Render will auto-detect `render.yaml`

6. Add environment variable:
   - Key: `GROQ_API_KEY`
   - Value: your Groq API key

7. Click **Deploy** — Your app will be live at `https://your-app.onrender.com`!

### Method 2: Manual Setup on Render

1. New Web Service → Connect GitHub repo
2. **Environment**: Docker
3. **Plan**: Free
4. **Health Check Path**: `/api/health`
5. Add env var: `GROQ_API_KEY` = your key
6. Deploy!

---

## 🌐 Other Free Hosting Options

| Platform | Free Tier | Docker | Easy Setup |
|----------|-----------|--------|------------|
| **Render.com** | ✅ Yes | ✅ Yes | ⭐⭐⭐⭐⭐ |
| **Railway.app** | ✅ $5 credit | ✅ Yes | ⭐⭐⭐⭐ |
| **Fly.io** | ✅ Yes | ✅ Yes | ⭐⭐⭐⭐ |
| **Koyeb** | ✅ Yes | ✅ Yes | ⭐⭐⭐ |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Chat page |
| GET | `/symptoms` | Symptom checker |
| GET | `/about` | About page |
| POST | `/api/chat` | Send chat message |
| POST | `/api/quick-symptoms` | Analyze symptoms |
| POST | `/api/clear-history` | Clear chat history |
| GET | `/api/health` | Health check |

### Example API Usage

```python
import requests

# Chat with the bot
response = requests.post('http://localhost:5000/api/chat', json={
    'message': 'What are the symptoms of diabetes?'
})
print(response.json()['response'])

# Analyze symptoms
response = requests.post('http://localhost:5000/api/quick-symptoms', json={
    'symptoms': ['Fever', 'Headache', 'Fatigue']
})
print(response.json()['analysis'])
```

---

## 🔧 Docker Commands Reference

```bash
# Build image
docker build -t mediassist-ai .

# Run container
docker run -p 5000:5000 --env-file .env mediassist-ai

# Check logs
docker logs mediassist-ai

# Check health
docker inspect --format='{{json .State.Health}}' mediassist-ai

# Stop and remove
docker stop mediassist-ai && docker rm mediassist-ai
```

---

## ⚕️ Medical Disclaimer

This application is for **informational purposes only**. It is NOT a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional.

**Emergency contacts (India):**
- Emergency: **112**
- Ambulance: **108**
- National Health Helpline: **1800-180-1104**

---

## 🛠️ Tech Stack

- **Backend**: Python 3.11, Flask 3.0
- **AI Model**: LLaMA 3.3 70B via Groq API
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Container**: Docker + Gunicorn
- **Deployment**: Render.com (Free)

---

Built with ❤️ for better healthcare access
