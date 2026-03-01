import json
import queue
import threading

from flask import Flask, request, jsonify, Response
from lib.crack_safe_check import crack_safe_helper

app = Flask(__name__)


@app.after_request
def add_cors_headers(response):
    """Allow frontend to call the API."""
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return response


def get_actual_combination(data):
    data = data or {}
    return data.get('actual_combination') or data.get('actualCombination') or ''


@app.route('/api/crack_safe/', methods=['POST'])
@app.route('/api/crack_safe', methods=['POST'])
def crack_safe():
    data = request.json or {}
    actual_combination = get_actual_combination(data)
    if not actual_combination or len(actual_combination) != 10 or not actual_combination.isdigit():
        return jsonify({'error': 'actual_combination must be a 10-digit string'}), 400
    attempts, time_taken = crack_safe_helper(actual_combination)

    return jsonify({
        'attempts': attempts,
        'time_taken': time_taken
    })


# Stream real-time attempt count via Server-Sent Events until safe is cracked.
@app.route('/api/crack_safe/stream/', methods=['POST'])
@app.route('/api/crack_safe/stream', methods=['POST'])
def crack_safe_stream():
    data = request.get_json(silent=True) or {}
    actual_combination = get_actual_combination(data)
    if not actual_combination or len(actual_combination) != 10 or not actual_combination.isdigit():
        return jsonify({'error': 'actual_combination must be a 10-digit string'}), 400

    progress_queue = queue.Queue()

    def run_crack():
        try:
            def on_attempt(n):
                progress_queue.put(('progress', n))

            attempts, time_taken = crack_safe_helper(actual_combination, on_attempt=on_attempt)
            progress_queue.put(('done', attempts, time_taken))
        except Exception as e:
            progress_queue.put(('error', str(e)))

    threading.Thread(target=run_crack, daemon=True).start()

    def generate():
        while True:
            msg = progress_queue.get()
            if msg[0] == 'progress':
                yield f"data: {json.dumps({'attempts': msg[1]})}\n\n"
            elif msg[0] == 'done':
                yield f"data: {json.dumps({'attempts': msg[1], 'time_taken': msg[2], 'done': True})}\n\n"
                break
            elif msg[0] == 'error':
                yield f"data: {json.dumps({'error': msg[1]})}\n\n"
                break

    return Response(
        generate(),
        mimetype='text/event-stream',
        headers={
            'Cache-Control': 'no-cache',
            'X-Accel-Buffering': 'no',
            'Connection': 'keep-alive',
        },
    )
