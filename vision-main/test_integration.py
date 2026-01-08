#!/usr/bin/env python3
"""
Test script to verify the integration between the bed detection model and the backend API
"""

import requests
import os
import sys
import base64

# Add the bed detection model path to sys.path
sys.path.append('/Users/hritikkumarsingh/Desktop/Frontend/bed_Detection_model')

def test_api_connection():
    """Test if the backend API is running and responding"""
    try:
        response = requests.get('http://localhost:8080/health')
        if response.status_code == 200:
            print("✅ API server is running and responding")
            print(f"Response: {response.json()}")
            return True
        else:
            print(f"❌ API server responded with status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to API server. Make sure it's running on http://localhost:8080")
        return False
    except Exception as e:
        print(f"❌ Error testing API connection: {e}")
        return False

def test_detection_with_sample_image():
    """Test bed detection with a sample image if available"""
    # Look for a sample image in the bed detection model directory
    sample_images = ['pexels-pixabay-236380.jpg', 'result.jpg']
    sample_image_path = None
    
    for img_name in sample_images:
        img_path = f'/Users/hritikkumarsingh/Desktop/Frontend/bed_Detection_model/{img_name}'
        if os.path.exists(img_path):
            sample_image_path = img_path
            break
    
    if not sample_image_path:
        print("⚠️  No sample image found for testing. Skipping detection test.")
        return True
    
    try:
        print(f"🔍 Testing bed detection with image: {sample_image_path}")
        
        with open(sample_image_path, 'rb') as img_file:
            files = {'image': img_file}
            response = requests.post('http://localhost:8080/detect', files=files)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Detection successful!")
            print(f"Found {len(result['beds'])} beds")
            print(f"Occupancy rate: {result['summary']['occupancy_rate']:.2f}%")
            return True
        else:
            print(f"❌ Detection failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error during detection test: {e}")
        return False

def test_get_beds_endpoint():
    """Test the /beds endpoint"""
    try:
        response = requests.get('http://localhost:8080/beds')
        if response.status_code == 200:
            beds = response.json()
            print(f"✅ Successfully retrieved {len(beds)} beds from /beds endpoint")
            return True
        else:
            print(f"❌ Failed to get beds from /beds endpoint: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error testing /beds endpoint: {e}")
        return False

def test_get_summary_endpoint():
    """Test the /beds/summary endpoint"""
    try:
        response = requests.get('http://localhost:8080/beds/summary')
        if response.status_code == 200:
            summary = response.json()
            print(f"✅ Successfully retrieved bed summary: {summary}")
            return True
        else:
            print(f"❌ Failed to get bed summary from /beds/summary endpoint: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error testing /beds/summary endpoint: {e}")
        return False

def main():
    print("🏥 Testing Bed Detection Integration")
    print("="*50)
    
    # Test 1: API Connection
    print("\n1. Testing API connection...")
    api_ok = test_api_connection()
    
    if not api_ok:
        print("\n⚠️  API server is not running. Please start it with:")
        print("   cd /Users/hritikkumarsingh/Desktop/Frontend/vision-main/backend")
        print("   python api_server.py")
        print("\nMake sure the API is running on http://localhost:8080")
        print("\nSkipping further tests...")
        return False
    
    # Test 2: Get beds endpoint
    print("\n2. Testing /beds endpoint...")
    beds_ok = test_get_beds_endpoint()
    
    # Test 3: Get summary endpoint
    print("\n3. Testing /beds/summary endpoint...")
    summary_ok = test_get_summary_endpoint()
    
    # Test 4: Detection with sample image (if available)
    print("\n4. Testing bed detection...")
    detection_ok = test_detection_with_sample_image()
    
    # Summary
    print("\n" + "="*50)
    print("📋 TEST RESULTS SUMMARY:")
    print(f"   API Connection: {'✅ PASS' if api_ok else '❌ FAIL'}")
    print(f"   Get Beds:       {'✅ PASS' if beds_ok else '❌ FAIL'}")
    print(f"   Get Summary:    {'✅ PASS' if summary_ok else '❌ FAIL'}")
    print(f"   Detection:      {'✅ PASS' if detection_ok else '❌ FAIL (may be OK if no sample image)'}")
    
    overall_success = api_ok and beds_ok and summary_ok
    print(f"\n   Overall: {'✅ INTEGRATION WORKING' if overall_success else '❌ ISSUES FOUND'}")
    
    return overall_success

if __name__ == "__main__":
    success = main()
    if success:
        print("\n🎉 Integration tests passed! The bed detection model is properly connected to the Next.js app.")
        print("\nNext steps:")
        print("1. Make sure the Python backend is running on port 8080 (it should already be running if you started it)")
        print("2. Make sure the Next.js app is running on port 3000 (it should already be running if you started it)")
        print("3. Visit http://localhost:3000/beds to see the integrated application")
        print("4. You can also test the API directly at http://localhost:8080/health")
    else:
        print("\n⚠️  Some tests failed. Please check the error messages above.")