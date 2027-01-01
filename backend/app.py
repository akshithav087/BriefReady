

from flask import Flask, request, jsonify
from flask_cors import CORS

from ai_service import (
    analyse_requirements,
    update_analysis_with_answers
)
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
               "http://localhost:5174",
          "http://127.0.0.1:5174",
"http://localhost:5175",
"http://127.0.0.1:5175",
"http://localhost:5176",
"http://127.0.0.1:5176",
"http://localhost:5177",
"http://127.0.0.1:5177",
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
    record = get_analysis(analysis_id)

    if record is None:
        return jsonify({"error": "Analysis not found."}), 404

    return jsonify(record), 200
@app.route("/api/analyses/<int:analysis_id>/update", methods=["PUT"])
def update_analysis(analysis_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON data."}), 400

    client_answers = data.get("client_answers")

    if not isinstance(client_answers, str) or not client_answers.strip():
        return jsonify({"error": "Client answers cannot be empty."}), 400

    existing_record = get_analysis(analysis_id)

    if existing_record is None:
        return jsonify({"error": "Analysis not found."}), 404

    try:
        existing_analysis = existing_record["analysis"]

        updated_analysis = update_analysis_with_answers(
            existing_analysis,
            client_answers
        )

        from ai_service import validate_analysis
        validate_analysis(updated_analysis)

        update_saved_analysis(analysis_id, updated_analysis)

        return jsonify({
            "success": True,
            "message": "Client answers saved successfully.",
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
