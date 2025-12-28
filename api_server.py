from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import subprocess
import os
import uuid
import json
from pathlib import Path

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Configuration
UPLOAD_FOLDER = 'uploads'
OUTPUT_FOLDER = 'result/video_out'
VENV_PYTHON = 'venv/bin/python3'

# Ensure directories exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

@app.route('/api/generate', methods=['POST'])
def generate_video():
    """
    Endpoint to generate video from text or image
    """
    try:
        # Get form data
        prompt = request.form.get('prompt')
        resolution = request.form.get('resolution', '540P')
        num_frames = request.form.get('num_frames', '48')
        guidance_scale = request.form.get('guidance_scale', '6.0')
        shift = request.form.get('shift', '8.0')
        inference_steps = request.form.get('inference_steps', '30')
        fps = request.form.get('fps', '24')
        seed = request.form.get('seed', None)
        
        if not prompt:
            return jsonify({'error': 'Prompt is required'}), 400
        
        # Build command
        cmd = [
            VENV_PYTHON,
            'generate_video.py',
            '--prompt', prompt,
            '--resolution', resolution,
            '--num_frames', num_frames,
            '--guidance_scale', guidance_scale,
            '--shift', shift,
            '--inference_steps', inference_steps,
            '--fps', fps,
        ]
        
        # Add seed if provided
        if seed:
            cmd.extend(['--seed', seed])
        
        # Handle image upload for image2video
        image_file = request.files.get('image')
        if image_file:
            # Save uploaded image
            image_id = str(uuid.uuid4())
            image_ext = os.path.splitext(image_file.filename)[1]
            image_path = os.path.join(UPLOAD_FOLDER, f'{image_id}{image_ext}')
            image_file.save(image_path)
            cmd.extend(['--image', image_path])
        
        # Run video generation script
        print(f"Running command: {' '.join(cmd)}")
        
        # Start the process
        process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        # Wait for completion
        stdout, stderr = process.communicate()
        
        if process.returncode != 0:
            print(f"Error: {stderr}")
            return jsonify({
                'error': 'Video generation failed',
                'details': stderr
            }), 500
        
        # Find the generated video (latest file in output folder)
        output_files = list(Path(OUTPUT_FOLDER).glob('*.mp4'))
        if not output_files:
            return jsonify({'error': 'No video file generated'}), 500
        
        latest_video = max(output_files, key=lambda x: x.stat().st_mtime)
        
        # Return video file path/URL
        return jsonify({
            'success': True,
            'video_path': str(latest_video),
            'message': 'Video generated successfully'
        })
    
    except Exception as e:
        print(f"Exception: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/download/<path:video_path>', methods=['GET'])
def download_video(video_path):
    """
    Endpoint to download generated video
    """
    try:
        return send_file(video_path, as_attachment=True)
    except Exception as e:
        return jsonify({'error': str(e)}), 404


@app.route('/api/status', methods=['GET'])
def status():
    """
    Health check endpoint
    """
    return jsonify({
        'status': 'running',
        'message': 'SkyReels API is running'
    })


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
