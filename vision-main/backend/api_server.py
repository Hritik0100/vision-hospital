"""
Backend API Server for Bed Detection Integration
This server interfaces with the bed detection model and provides REST endpoints
for the Next.js application to consume bed occupancy data.
"""

from curses import KEY_SAVE
from pydoc import safeimport
from sqlite3.dbapi2 import adapt
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import sys
import os
import json
import base64
from datetime import datetime
from io import BytesIO
import tempfile
import threading
import time

# Add the backend path to sys.path to import our adapter
sys.path.append('/Users/hritikkumarsingh/Desktop/Frontend/vision-main/backend')

from bed_detector_adapter import get_bed_detector

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Global variables to store the detection results
latest_detection_results = {
    'beds': [],
    'timestamp': None,
    'total_beds': 0,
    'occupied_beds': 0,
    'free_beds': 0,
    'occupancy_rate': 0.0
}

# Lock for thread-safe access to shared data
detection_lock = threading.Lock()

def initialize_detector():
    """Initialize the bed detector instance"""
    try:
        detector = get_bed_detector()
        print("✅ Bed detector initialized successfully")
        return True
    except Exception as e:
        print(f"❌ Error initializing bed detector: {e}")
        return False



@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Bed Detection API is running'
    })

@app.route('/detect', methods=['POST'])
def detect_beds():
    """Detect beds in an uploaded image"""
    global latest_detection_results
    
    try:
        success = initialize_detector()
        if not success:
            return jsonify({'error': 'Bed detector not available'}), 500
        
        # Check if image data is provided
        if 'image' not in request.files and 'image_data' not in request.form:
            return jsonify({'error': 'No image provided'}), 400
        
        # Handle image data
        if 'image' in request.files:
            file = request.files['image']
            image_data = file.read()
        else:
            # Handle base64 encoded image data
            image_data = base64.b64decode(request.form['image_data'])
        
        # Get the bed detector instance
        detector = get_bed_detector()
        
        # Process the image with the detector
        result = detector.process_image_for_frontend(image_data)
        beds_data = result['beds']
        
        # Update global results
        with detection_lock:
            latest_detection_results = {
                'beds': beds_data,
                'timestamp': datetime.utcnow(),
                'total_beds': len(beds_data),
                'occupied_beds': len([bed for bed in beds_data if bed['status'] == 'OCCUPIED']),
                'free_beds': len([bed for bed in beds_data if bed['status'] == 'FREE']),
                'occupancy_rate': (len([bed for bed in beds_data if bed['status'] == 'OCCUPIED']) / len(beds_data)) * 100 if beds_data else 0.0
            }
        
        return jsonify({
            'success': True,
            'beds': beds_data,
            'annotated_image': result.get('annotated_image', ''),
            'summary': result['summary']
        })
    
    except Exception as e:
        print(f"Error in detect_beds: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/beds', methods=['GET'])
def get_beds():
    """Get latest bed detection results"""
    with detection_lock:
        if latest_detection_results['beds']:
            return jsonify(latest_detection_results['beds'])
        else:
            # Return mock data if no detection has been performed yet
            mock_beds = []
            for i in range(10):  # Create 10 mock beds
                occupied = i % 3 == 0  # Every third bed is occupied
                mock_beds.append({
                    'bed_id': f'B{i+1:02d}',
                    'occupied_probability': 1.0 if occupied else 0.0,
                    'confidence': 0.85 + (0.15 * (i % 3)),
                    'status': 'OCCUPIED' if occupied else 'FREE',
                    'last_updated': datetime.utcnow().isoformat()
                })
            return jsonify(mock_beds)

@app.route('/beds/summary', methods=['GET'])
def get_beds_summary():
    """Get summary of bed occupancy"""
    with detection_lock:
        if latest_detection_results['beds']:
            return jsonify({
                'total_beds': latest_detection_results['total_beds'],
                'occupied_beds': latest_detection_results['occupied_beds'],
                'free_beds': latest_detection_results['free_beds'],
                'occupancy_rate': latest_detection_results['occupancy_rate'],
                'last_updated': latest_detection_results['timestamp'].isoformat() if latest_detection_results['timestamp'] else None
            })
        else:
            # Return mock summary
            occupied = 4
            total = 10
            return jsonify({
                'total_beds': total,
                'occupied_beds': occupied,
                'free_beds': total - occupied,
                'occupancy_rate': (occupied / total) * 100,
                'last_updated': datetime.utcnow().isoformat()
            })

@app.route('/process-video', methods=['POST'])
def process_video():
    """Process a video file for bed detection"""
    try:
        success = initialize_detector()
        if not success:
            return jsonify({'error': 'Bed detector not available'}), 500
        
        if 'video' not in request.files:
            return jsonify({'error': 'No video file provided'}), 400
        
        file = request.files['video']
        
        # Save video temporarily
        with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as temp_file:
            file.save(temp_file.name)
            temp_video_path = temp_file.name
        
        try:
            # In a real implementation, we would process the video with the detector
            # detector = get_bed_detector()
            # result = detector.process_video(temp_video_path)  
            
            # For now, return a placeholder response
            return jsonify({
                'success': True,
                'message': 'Video processing started',
                'video_path': temp_video_path
            })
        finally:
            # Clean up temporary file
            os.unlink(temp_video_path)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Initialize the detector when the server starts
    initialize_detector()
    
    # Run the Flask app
    app.run(debug=True, host='0.0.0.0', port=8080)