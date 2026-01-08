"""
Adapter for the bed detection model to work with the backend API
"""
import sys
import os
sys.path.append('/Users/hritikkumarsingh/Desktop/Frontend/bed_Detection_model')

from bed_detector import OptimizedBedDetector
import cv2
import numpy as np
from datetime import datetime
import tempfile
import base64

class BedDetectionAdapter:
    def __init__(self):
        self.detector = OptimizedBedDetector(
            bed_model_path=None,  # Using default model for now
            person_model_path='yolov8n.pt',
            bed_conf=0.25,
            person_conf=0.5,
            iou_threshold=0.08
        )
    
    def detect_from_image_bytes(self, image_bytes):
        """Process image bytes and return bed detection results"""
        # Decode image bytes
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise ValueError("Could not decode image")
        
        # Process frame
        annotated_frame, stats = self.detector.process_frame(image)
        
        # Since the process_frame method doesn't return the bed/person details in a structured way,
        # we need to call the detection methods directly
        beds, persons = self.detector.detect_beds_and_persons(image)
        occupied_beds, matches = self.detector.match_persons_to_beds(beds, persons)
        
        # Prepare results
        detection_result = {
            'beds': beds,
            'persons': persons,
            'occupied_beds': list(occupied_beds),
            'matches': matches,
            'stats': stats,
            'timestamp': datetime.utcnow()
        }
        
        return detection_result, annotated_frame
    
    def convert_to_frontend_format(self, detection_result, bed_id_counter=0):
        """Convert detection result to format expected by frontend"""
        beds_data = []
        
        for i, bed in enumerate(detection_result['beds']):
            x1, y1, x2, y2, conf = bed
            is_occupied = i in detection_result['occupied_beds']
            
            bed_data = {
                'bed_id': f'B{str(bed_id_counter + i + 1).zfill(2)}',
                'occupied_probability': 1.0 if is_occupied else 0.0,
                'confidence': float(conf),
                'status': 'OCCUPIED' if is_occupied else 'FREE',
                'last_updated': detection_result['timestamp'].isoformat(),
                'coordinates': {'x1': int(x1), 'y1': int(y1), 'x2': int(x2), 'y2': int(y2)},
                'occupied': is_occupied
            }
            beds_data.append(bed_data)
        
        return beds_data
    
    def process_image_for_frontend(self, image_bytes):
        """Complete process: detect beds and return data in frontend format"""
        detection_result, annotated_frame = self.detect_from_image_bytes(image_bytes)
        beds_data = self.convert_to_frontend_format(detection_result)
        
        # Encode the annotated image to return to frontend if needed
        _, buffer = cv2.imencode('.jpg', annotated_frame)
        annotated_image_base64 = base64.b64encode(buffer).decode('utf-8')
        
        return {
            'beds': beds_data,
            'annotated_image': annotated_image_base64,
            'summary': detection_result['stats']
        }

# Global instance
bed_detection_adapter = None

def get_bed_detector():
    global bed_detection_adapter
    if bed_detection_adapter is None:
        bed_detection_adapter = BedDetectionAdapter()
    return bed_detection_adapter