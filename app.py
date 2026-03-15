import os
import json
import logging
from dotenv import load_dotenv
from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
from groq import Groq
from datetime import datetime
import uuid

# Load .env file FIRST before anything else
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "medical-chatbot-secret-2024")
CORS(app)

# Initialize Groq client
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

# Medical system prompt
MEDICAL_SYSTEM_PROMPT = """You are MediAssist AI, an advanced medical information assistant powered by cutting-edge AI technology. You provide:

1. **Symptom Analysis**: Help users understand their symptoms and possible conditions
2. **Medical Information**: Explain diseases, conditions, medications, and treatments
3. **Health Guidance**: Offer general wellness advice and preventive care tips
4. **Drug Information**: Provide medication details, dosages, and interactions
5. **Emergency Triage**: Identify urgent symptoms that require immediate medical attention

IMPORTANT GUIDELINES:
- Always recommend consulting a qualified healthcare professional for diagnosis and treatment
- For emergencies (chest pain, difficulty breathing, stroke symptoms), IMMEDIATELY advise calling emergency services
- Provide evidence-based, accurate medical information
- Be empathetic, clear, and professional in all responses
- Use simple language while maintaining medical accuracy
- Format responses with clear headings, bullet points when appropriate
- Always include a disclaimer when discussing serious medical conditions

You are NOT a replacement for professional medical advice. You are an information assistant."""


def get_or_create_session():
    """Get existing session or create new one."""
    if "session_id" not in session:
        session["session_id"] = str(uuid.uuid4())
    if "chat_history" not in session:
        session["chat_history"] = []
    return session["session_id"]


@app.route("/")
def index():
    """Main chat page."""
    get_or_create_session()
    return render_template("index.html")


@app.route("/about")
def about():
    """About page."""
    return render_template("about.html")


@app.route("/symptoms")
def symptoms():
    """Symptom checker page."""
    return render_template("symptoms.html")


@app.route("/api/chat", methods=["POST"])
def chat():
    """Handle chat messages."""
    try:
        data = request.get_json()
        user_message = data.get("message", "").strip()

        if not user_message:
            return jsonify({"error": "Message cannot be empty"}), 400

        if len(user_message) > 2000:
            return jsonify({"error": "Message too long (max 2000 characters)"}), 400

        # Get session history
        get_or_create_session()
        chat_history = session.get("chat_history", [])

        # Build messages for API
        messages = [{"role": "system", "content": MEDICAL_SYSTEM_PROMPT}]

        # Add recent history (last 10 exchanges)
        for msg in chat_history[-10:]:
            messages.append(msg)

        # Add current user message
        messages.append({"role": "user", "content": user_message})

        # Call Groq API
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            max_tokens=1024,
            temperature=0.7,
            top_p=0.9,
        )

        assistant_message = response.choices[0].message.content

        # Update session history
        chat_history.append({"role": "user", "content": user_message})
        chat_history.append({"role": "assistant", "content": assistant_message})
        session["chat_history"] = chat_history[-20:]  # Keep last 20 messages
        session.modified = True

        # Log usage
        logger.info(
            f"Session {session['session_id']}: tokens used = {response.usage.total_tokens}"
        )

        return jsonify(
            {
                "response": assistant_message,
                "session_id": session["session_id"],
                "timestamp": datetime.now().isoformat(),
                "tokens_used": response.usage.total_tokens,
            }
        )

    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        return jsonify({"error": f"An error occurred: {str(e)}"}), 500


@app.route("/api/clear-history", methods=["POST"])
def clear_history():
    """Clear chat history for current session."""
    session["chat_history"] = []
    session.modified = True
    return jsonify({"message": "Chat history cleared", "success": True})


@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint for Docker/deployment."""
    return jsonify(
        {
            "status": "healthy",
            "service": "MediAssist AI",
            "version": "1.0.0",
            "timestamp": datetime.now().isoformat(),
        }
    )


@app.route("/api/quick-symptoms", methods=["POST"])
def quick_symptoms():
    """Quick symptom analysis endpoint."""
    try:
        data = request.get_json()
        symptoms_list = data.get("symptoms", [])

        if not symptoms_list:
            return jsonify({"error": "No symptoms provided"}), 400

        symptoms_text = ", ".join(symptoms_list)
        prompt = f"""A patient is experiencing the following symptoms: {symptoms_text}

Please provide:
1. Possible conditions associated with these symptoms
2. Severity assessment (mild/moderate/severe)
3. Recommended next steps
4. Warning signs to watch for
5. Whether immediate medical attention is needed

Be concise and clear."""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": MEDICAL_SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            max_tokens=800,
            temperature=0.5,
        )

        return jsonify(
            {
                "analysis": response.choices[0].message.content,
                "symptoms": symptoms_list,
                "timestamp": datetime.now().isoformat(),
            }
        )

    except Exception as e:
        logger.error(f"Symptom analysis error: {str(e)}")
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "False").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)