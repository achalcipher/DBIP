"""
Entry point — Digital Behavioral Identity Platform API (Flask, no database)
Run with: python app.py
"""
from flask import Flask
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": ["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"]}}, supports_credentials=True)

from routes.auth import auth_bp
from routes.interactions import interactions_bp
from routes.identity import identity_bp
from routes.simulation import simulation_bp

app.register_blueprint(auth_bp)
app.register_blueprint(interactions_bp)
app.register_blueprint(identity_bp)
app.register_blueprint(simulation_bp)

@app.get("/")
def root():
    return {"message": "DBIP API is running"}

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=8000)
