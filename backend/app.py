from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import string
import os

app = Flask(__name__)
CORS(app)

BASE = os.path.dirname(os.path.abspath(__file__))
arr = list(string.ascii_lowercase)

@app.route("/api/speech-to-sign", methods=["POST"])  # ✅ IMPORTANT
def speech_to_sign():

    data = request.get_json()
    text = data.get("text", "")

    text = text.lower().strip()

    for c in string.punctuation:
        text = text.replace(c, "")

    print("Processed Text:", text)

    output = []

    gif_path = os.path.join(BASE, "ISL_Gifs", f"{text}.gif")

    if os.path.exists(gif_path):
        output.append(f"ISL_Gifs/{text}.gif")
    else:
        for ch in text:
            if ch in arr:
                output.append(f"letters/{ch}.jpg")

    return jsonify({
        "text": text,
        "sequence": output
    })


@app.route('/letters/<path:filename>')
def serve_letters(filename):
    return send_from_directory(os.path.join(BASE, 'letters'), filename)


@app.route('/ISL_Gifs/<path:filename>')
def serve_gifs(filename):
    return send_from_directory(os.path.join(BASE, 'ISL_Gifs'), filename)


if __name__ == "__main__":
    app.run(port=5000, debug=True)