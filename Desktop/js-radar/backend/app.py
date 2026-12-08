from flask import Flask, request, jsonify
from flask_cors import CORS
from scanner import scan_js_files

app = Flask(__name__)
CORS(app) 

@app.route('/api/scan', methods=['POST', 'OPTIONS'])
def scan():
    if request.method == 'OPTIONS':
        return jsonify({"status": "ok"}), 200
        
    data = request.json
    if not data or 'url' not in data:
        return jsonify({"error": "URL daalna zaroori hai"}), 400
        
    target_url = data.get('url')
    result = scan_js_files(target_url)
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True, port=5000)