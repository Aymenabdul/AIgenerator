import React, { useState, useRef } from 'react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('text2video');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const fileInputRef = useRef(null);

  // Form state
  const [formData, setFormData] = useState({
    prompt: '',
    resolution: '540P',
    numFrames: 48,
    guidanceScale: 6.0,
    shift: 8.0,
    inferenceSteps: 30,
    fps: 24,
    seed: Math.floor(Math.random() * 4294967294),
    usePromptEnhancer: false,
    useTeacache: false,
    teacacheThresh: 0.2,
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleGenerate = async () => {
    if (!formData.prompt) {
      setStatusMessage({ type: 'error', text: 'Please enter a prompt' });
      return;
    }

    if (activeTab === 'image2video' && !imageFile) {
      setStatusMessage({ type: 'error', text: 'Please upload an image' });
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setStatusMessage({ type: 'info', text: 'Starting video generation...' });

    // Simulate progress (in real implementation, this would come from the backend)
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10;
      });
    }, 1000);

    try {
      // TODO: Replace with actual API call
      const formDataToSend = new FormData();
      formDataToSend.append('prompt', formData.prompt);
      formDataToSend.append('resolution', formData.resolution);
      formDataToSend.append('num_frames', formData.numFrames);
      formDataToSend.append('guidance_scale', formData.guidanceScale);
      formDataToSend.append('shift', formData.shift);
      formDataToSend.append('inference_steps', formData.inferenceSteps);
      formDataToSend.append('fps', formData.fps);
      formDataToSend.append('seed', formData.seed);

      if (activeTab === 'image2video' && imageFile) {
        formDataToSend.append('image', imageFile);
      }

      // Call the API
      const response = await fetch('http://localhost:5001/api/generate', {
        method: 'POST',
        body: formDataToSend
      });

      if (!response.ok) {
        throw new Error('Video generation failed');
      }

      const data = await response.json();

      // Handle successful generation
      clearInterval(progressInterval);
      setProgress(100);
      setStatusMessage({ type: 'success', text: data.message || 'Video generated successfully!' });
      setIsGenerating(false);

      // Set the generated video URL (you'll need to serve this via the API)
      if (data.video_path) {
        setGeneratedVideo(`http://localhost:5001/api/download/${encodeURIComponent(data.video_path)}`);
      }

    } catch (error) {
      clearInterval(progressInterval);
      setStatusMessage({ type: 'error', text: `Error: ${error.message}` });
      setIsGenerating(false);
    }
  };

  const randomizeSeed = () => {
    setFormData(prev => ({
      ...prev,
      seed: Math.floor(Math.random() * 4294967294)
    }));
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon">🎬</div>
            <div className="logo-text">
              <h1>SkyReels AI</h1>
              <p>AI-Powered Video Generation</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container">
        <div className="main-grid">
          {/* Input Section */}
          <div className="input-section">
            <div className="card fade-in">
              <div className="card-header">
                <h2 className="card-title">
                  <span>✨</span> Create Your Video
                </h2>
                <p className="card-subtitle">
                  Transform your ideas into stunning AI-generated videos
                </p>
              </div>

              {/* Tabs */}
              <div className="tabs">
                <button
                  className={`tab ${activeTab === 'text2video' ? 'active' : ''}`}
                  onClick={() => setActiveTab('text2video')}
                >
                  <span>📝</span> Text to Video
                </button>
                <button
                  className={`tab ${activeTab === 'image2video' ? 'active' : ''}`}
                  onClick={() => setActiveTab('image2video')}
                >
                  <span>🖼️</span> Image to Video
                </button>
              </div>

              {/* Prompt Input */}
              <div className="form-group">
                <label className="form-label">Prompt</label>
                <textarea
                  className="form-textarea"
                  name="prompt"
                  value={formData.prompt}
                  onChange={handleInputChange}
                  placeholder="Describe the video you want to generate... e.g., 'A serene lake surrounded by mountains at sunset, with a few swans gracefully gliding across the water'"
                />
                <p className="form-hint">
                  Be descriptive and specific for best results
                </p>
              </div>

              {/* Image Upload (for image2video) */}
              {activeTab === 'image2video' && (
                <div className="form-group">
                  <label className="form-label">Input Image</label>
                  <div
                    className={`file-upload ${imageFile ? 'has-file' : ''}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      style={{ display: 'none' }}
                    />
                    {!imagePreview ? (
                      <>
                        <div className="file-upload-icon">📁</div>
                        <div className="file-upload-text">
                          Click to upload or drag and drop
                        </div>
                        <div className="file-upload-hint">
                          PNG, JPG or WEBP (max. 10MB)
                        </div>
                      </>
                    ) : (
                      <div className="file-preview">
                        <img src={imagePreview} alt="Preview" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Basic Settings */}
              <div className="form-group">
                <label className="form-label">Resolution</label>
                <select
                  className="form-select"
                  name="resolution"
                  value={formData.resolution}
                  onChange={handleInputChange}
                >
                  <option value="540P">540P (960×544)</option>
                  <option value="720P">720P (1280×720)</option>
                </select>
              </div>

              <div className="form-group">
                <div className="slider-group">
                  <div className="slider-label">
                    <label className="form-label">Number of Frames</label>
                    <span className="slider-value">{formData.numFrames}</span>
                  </div>
                  <input
                    type="range"
                    className="slider"
                    name="numFrames"
                    min="16"
                    max="97"
                    step="1"
                    value={formData.numFrames}
                    onChange={handleInputChange}
                  />
                  <p className="form-hint">
                    More frames = longer video ({(formData.numFrames / formData.fps).toFixed(1)}s at {formData.fps} fps)
                  </p>
                </div>
              </div>

              {/* Advanced Settings */}
              <div className="advanced-toggle">
                <button
                  className="advanced-toggle-button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                >
                  <span>{showAdvanced ? '▼' : '▶'}</span>
                  Advanced Settings
                </button>

                {showAdvanced && (
                  <div className="advanced-settings slide-in">
                    <div className="form-group">
                      <div className="slider-group">
                        <div className="slider-label">
                          <label className="form-label">Guidance Scale</label>
                          <span className="slider-value">{formData.guidanceScale}</span>
                        </div>
                        <input
                          type="range"
                          className="slider"
                          name="guidanceScale"
                          min="1"
                          max="15"
                          step="0.5"
                          value={formData.guidanceScale}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <div className="slider-group">
                        <div className="slider-label">
                          <label className="form-label">Shift</label>
                          <span className="slider-value">{formData.shift}</span>
                        </div>
                        <input
                          type="range"
                          className="slider"
                          name="shift"
                          min="1"
                          max="15"
                          step="0.5"
                          value={formData.shift}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <div className="slider-group">
                        <div className="slider-label">
                          <label className="form-label">Inference Steps</label>
                          <span className="slider-value">{formData.inferenceSteps}</span>
                        </div>
                        <input
                          type="range"
                          className="slider"
                          name="inferenceSteps"
                          min="10"
                          max="50"
                          step="5"
                          value={formData.inferenceSteps}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <div className="slider-group">
                        <div className="slider-label">
                          <label className="form-label">FPS</label>
                          <span className="slider-value">{formData.fps}</span>
                        </div>
                        <input
                          type="range"
                          className="slider"
                          name="fps"
                          min="16"
                          max="30"
                          step="2"
                          value={formData.fps}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Seed</label>
                      <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                        <input
                          type="number"
                          className="form-input"
                          name="seed"
                          value={formData.seed}
                          onChange={handleInputChange}
                        />
                        <button
                          className="btn btn-secondary"
                          onClick={randomizeSeed}
                          type="button"
                        >
                          🎲
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Generate Button */}
              <button
                className="btn btn-primary btn-full btn-large"
                onClick={handleGenerate}
                disabled={isGenerating}
                style={{ marginTop: 'var(--spacing-xl)' }}
              >
                {isGenerating ? (
                  <>
                    <span className="spinner"></span>
                    Generating...
                  </>
                ) : (
                  <>
                    <span>✨</span>
                    Generate Video
                  </>
                )}
              </button>

              {/* Status Message */}
              {statusMessage && (
                <div className={`status-message ${statusMessage.type}`}>
                  <span>{statusMessage.type === 'error' ? '❌' : statusMessage.type === 'success' ? '✅' : 'ℹ️'}</span>
                  {statusMessage.text}
                </div>
              )}
            </div>
          </div>

          {/* Preview Section */}
          <div className="preview-section">
            <div className="card fade-in">
              <div className="card-header">
                <h2 className="card-title">
                  <span>🎥</span> Preview
                </h2>
                <p className="card-subtitle">
                  Your generated video will appear here
                </p>
              </div>

              {generatedVideo ? (
                <>
                  <div className="video-result">
                    <video src={generatedVideo} controls />
                  </div>
                  <button className="btn btn-primary btn-full download-button">
                    <span>⬇️</span>
                    Download Video
                  </button>
                </>
              ) : (
                <div className="preview-placeholder">
                  <div className="preview-icon">🎬</div>
                  <div className="preview-text">
                    {isGenerating ? 'Generating your video...' : 'No video yet'}
                  </div>
                  <div className="preview-hint">
                    {isGenerating ? 'This may take a few minutes' : 'Fill in the form and click Generate'}
                  </div>
                </div>
              )}

              {/* Progress */}
              {isGenerating && (
                <div className="progress-section">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="progress-text">
                    {progress}% Complete
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
