from flask import Flask, Response
from flask_cors import CORS
import json
import time
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

def generate_notifications():
    count = 1
    while count <= 10:
        notification = {
            "id": count,
            "message": f"Notification #{count}",
            "timestamp": datetime.now().isoformat(),
            "type": "info"
        }
        yield f"data: {json.dumps(notification)}\n\n"
        count += 1
        time.sleep(2)  # Send notification every 2 seconds

@app.route('/notifications')
def notifications():
    return Response(
        generate_notifications(),
        mimetype='text/event-stream',
        headers={
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*'
        }
    )

if __name__ == '__main__':
    print("Mock notification server running at http://localhost:3001")
    print("SSE endpoint: http://localhost:3001/notifications")
    app.run(host='0.0.0.0', port=3001, threaded=True)