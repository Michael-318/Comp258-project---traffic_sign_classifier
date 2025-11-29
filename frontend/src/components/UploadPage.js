import React, { useState, useEffect } from "react";
import { api } from "../api";
import "./upload.css";
// import ConfidenceGauge from "./ConfidenceGauge";


export default function UploadPage() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
        if (result?.confidence == null) return;

        // reset to 0 first so animation starts fresh
        setAnimatedValue(0);

        // update after 50ms → CSS animates the transition
        setTimeout(() => {
          setAnimatedValue(result.confidence);
        }, 50);
      }, [result?.confidence]);

  const handleUpload = (e) => {
    const file = e.target.files[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handlePredict = async () => {

    if (!image) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("file", image);
    

    try {
      const response = await api.post("/predict", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(response.data);
    } catch (err) {
      console.log(err)
    }

    setLoading(false);

  };

  return (
    <div className="dashboard">

      {/* Left Sidebar */}
      <aside className="sidebar">
        <h2 className="sidebar-title">🚦Traffic Sign Classifier</h2>

        {/* The following are the menu items - would update on future as different dashboards */}
        
        <nav className="menu"> 
          <button className="menu-item active">Classifier</button>
          {/* <button className="menu-item">Dataset</button>
          <button className="menu-item">Models</button>
          <button className="menu-item">Settings</button> */}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="content">
        <header className="topbar">
          <h1>Classifier Dashboard</h1>
        </header>

        <div className="grid">

          {/* Upload Card */}
          <div className="card upload-card">
            <h2>Upload Traffic Sign</h2>

            <label className="upload-zone" htmlFor="fileInput">
              <div className="upload-inner">
                <span className="upload-icon">⬆️</span>
                <p>Click or drop an image here</p>
              </div>
            </label>

            <input
              id="fileInput"
              type="file"
              accept="image/*"
              onChange={handleUpload}
              hidden
            />

            {image && (
              <button
                className="btn"
                onClick={handlePredict}
                disabled={loading}
              >
                {loading ? "Analyzing…" : "Run Prediction"}
              </button>
            )}
          </div>

          {/* Preview Card */}
          <div className="card preview-card">
            <h2>Image Preview</h2>

            {preview ? (
              <img src={preview} alt="Preview" className="preview-img" />
            ) : (
              <p className="placeholder">No image selected.</p>
            )}
          </div>

          {/* Result Card */}
          <div className="card result-card">
            <h2>Prediction Result</h2>

            {result ? (
              <>
                <div className="result-item">
                  <span>Class ID:</span>
                  <strong>{result.classId}</strong>
                </div>

                <div className="result-item">
                  <span>Label:</span>
                  <strong>{result.label}</strong>
                </div>

                <p style={{ marginTop: 10 }}>Confidence</p>

                <div className="circular-progress">
                  <svg className="circle" width="120" height="120">
                    <circle
                      className="bg"
                      cx="60"
                      cy="60"
                      r="50"
                    />
                    <circle
                      className="progress"
                      cx="60"
                      cy="60"
                      r="50"
                      style={{
                        strokeDashoffset: `calc(314 - (314 * ${animatedValue}))`,
                        
                        // 🎨 Color logic
                      stroke:
                        result.confidence < 0.5
                          ? "#f44336"        // red
                          : result.confidence < 0.80
                          ? "#f6be05ff"        // yellow
                          : "#4caf50"        // green 
                      }}
                    />
                  </svg>

                  <div className="percent-label">
                    {(animatedValue * 100).toFixed(2)}%
                  </div>
                </div>
              </>
            ) : (
              <p className="placeholder">Run a prediction to see results.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
