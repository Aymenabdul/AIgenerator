# SkyReels AI - Video Generation UI

A beautiful React-based web interface for the SkyReels V2 video generation model.

## Features

- 🎬 **Text-to-Video Generation** - Create videos from text prompts
- 🖼️ **Image-to-Video Generation** - Animate your images with AI
- ⚙️ **Advanced Controls** - Fine-tune generation parameters
- 🎨 **Premium UI** - Modern, responsive design with dark theme
- 📊 **Real-time Progress** - Track generation progress

## Setup Instructions

### 1. Backend API Setup

First, make sure you have the Python environment set up:

```bash
# Navigate to the project root
cd /Users/aymen/Desktop/hithub/SkyReels-V2

# Activate virtual environment
source venv/bin/activate

# Install Flask dependencies (already done)
pip install flask flask-cors

# Start the API server
python3 api_server.py
```

The API server will start on `http://localhost:5000`

### 2. Frontend Setup

In a new terminal window:

```bash
# Navigate to the web-ui directory
cd /Users/aymen/Desktop/hithub/SkyReels-V2/web-ui

# Start the React development server
npm start
```

The React app will open automatically at `http://localhost:3000`

## Usage

### Text-to-Video

1. Select the "Text to Video" tab
2. Enter a descriptive prompt (e.g., "A serene lake surrounded by mountains at sunset")
3. Choose your resolution (540P or 720P)
4. Adjust the number of frames for video length
5. (Optional) Expand "Advanced Settings" for fine-tuning
6. Click "Generate Video"

### Image-to-Video

1. Select the "Image to Video" tab
2. Upload an image by clicking or dragging into the upload area
3. Enter a prompt describing the desired animation
4. Configure settings as needed
5. Click "Generate Video"

## API Endpoints

### POST `/api/generate`

Generate a video from text or image.

**Parameters:**
- `prompt` (required): Text description
- `resolution`: "540P" or "720P" (default: "540P")
- `num_frames`: Number of frames (default: 48)
- `guidance_scale`: CFG scale (default: 6.0)
- `shift`: Shift parameter (default: 8.0)
- `inference_steps`: Number of denoising steps (default: 30)
- `fps`: Frames per second (default: 24)
- `seed`: Random seed (optional)
- `image`: Image file for image-to-video (optional)

**Response:**
```json
{
  "success": true,
  "video_path": "result/video_out/video.mp4",
  "message": "Video generated successfully"
}
```

### GET `/api/download/<video_path>`

Download a generated video file.

### GET `/api/status`

Health check endpoint.

## Configuration

### Advanced Settings

- **Guidance Scale** (1-15): Controls how closely the video follows the prompt
- **Shift** (1-15): Adjusts the generation dynamics
- **Inference Steps** (10-50): More steps = higher quality but slower
- **FPS** (16-30): Video frame rate
- **Seed**: For reproducible results

## Generated Videos

All generated videos are saved in:
```
result/video_out/
```

File naming format:
```
<prompt>_<seed>_<timestamp>.mp4
```

## Tips for Best Results

1. **Be Specific**: Detailed prompts yield better results
2. **Start Small**: Begin with 540P and fewer frames for faster testing
3. **Use Seeds**: Save seed numbers for reproducible results
4. **Experiment**: Try different guidance scales and shifts for varied styles

## Troubleshooting

### Backend Issues

- **Error: Module not found**: Make sure you're in the virtual environment
- **CUDA errors**: Ensure you have a compatible GPU with CUDA installed
- **Model download fails**: Check your internet connection and disk space

### Frontend Issues

- **Connection refused**: Ensure the backend API is running on port 5000
- **CORS errors**: flask-cors should handle this, restart both servers
- **Upload fails**: Check file size and format (max 10MB, images only)

## Development

### Project Structure

```
SkyReels-V2/
├── web-ui/                 # React frontend
│   ├── src/
│   │   ├── App.js         # Main component
│   │   ├── App.css        # UI styling
│   │   └── index.css      # Global styles
│   └── public/
├── api_server.py          # Flask backend
├── generate_video.py      # Video generation script
└── venv/                  # Python virtual environment
```

### Customization

To customize the UI:
1. Edit color variables in `web-ui/src/index.css`
2. Modify components in `web-ui/src/App.js`
3. Adjust API endpoints in `api_server.py`

## Technologies Used

- **Frontend**: React.js, Modern CSS with animations
- **Backend**: Flask, Python
- **AI Model**: SkyReels V2 (PyTorch, Diffusers)
- **Styling**: Custom CSS with CSS variables, gradients, and glassmorphism

## License

See the main project LICENSE file for details.

## Support

For issues and questions:
1. Check the console logs (both browser and terminal)
2. Verify all dependencies are installed
3. Ensure the GPU has sufficient memory
4. Review the generated video path/permissions

---

Built with ❤️ for the SkyReels V2 project
