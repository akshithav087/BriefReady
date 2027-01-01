

from flask import Flask, request, jsonify
from flask_cors import CORS

from ai_service import analyse_requirements
from database import (
    initialise_database,
    save_analysis,
    get_analysis,
    update_saved_analysis
)

app = Flask(__name__)

CORS(app, resources={
    r"/api/*": {
        "origins": [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000"
        ]
    }
})

initialise_database()


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "success",
        "message": "BriefReady backend is running!"
    }), 200


@app.route("/api/analyze", methods=["POST"])
def analyze():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A valid JSON request body is required."}), 400

    client_message = data.get("client_message")

    if not isinstance(client_message, str):
        return jsonify({"error": "client_message must be a string."}), 400

    if not client_message.strip():
        return jsonify({"error": "Client message cannot be empty."}), 400

    if len(client_message) > 10000:
        return jsonify({"error": "Client message cannot exceed 10000 characters."}), 413

    try:
        analysis = analyse_requirements(client_message)

        analysis_id = save_analysis(client_message, analysis)

        return jsonify({
            "analysis_id": analysis_id,
            **analysis
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        app.logger.exception("Requirement analysis failed")
        return jsonify({"error": "Analysis failed. Please try again."}), 502


@app.route("/api/analyses/<int:analysis_id>", methods=["GET"])
def retrieve_analysis(analysis_id):

    result = get_analysis(analysis_id)

    if result is None:
        return jsonify({"error": "Analysis not found."}), 404

    return jsonify(result), 200


@app.route("/api/analyses/<int:analysis_id>/update", methods=["PUT"])
def update_analysis(analysis_id):

    existing = get_analysis(analysis_id)

    if existing is None:
        return jsonify({"error": "Analysis not found."}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A valid JSON request body is required."}), 400

    updated_analysis = data.get("analysis")

    if not isinstance(updated_analysis, dict):
        return jsonify({"error": "analysis must be a JSON object."}), 400

    try:
        from ai_service import validate_analysis

        validate_analysis(updated_analysis)

        updated = update_saved_analysis(analysis_id, updated_analysis)

        if not updated:
            return jsonify({"error": "Analysis could not be updated."}), 404

        return jsonify({
            "status": "success",
            "message": "Analysis updated successfully.",
            "analysis_id": analysis_id,
            "analysis": updated_analysis
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "API endpoint not found."}), 404


@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({"error": "HTTP method not allowed."}), 405


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
