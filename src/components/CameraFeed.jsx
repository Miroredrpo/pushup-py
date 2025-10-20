import React, { useRef, useEffect, useState } from 'react';
import PoseWorker from '../workers/pose.worker.js?worker';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { POSE_CONNECTIONS } from '@mediapipe/pose';

const CameraFeed = ({ onPoseUpdate, sessionActive }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isWorkerReady, setIsWorkerReady] = useState(false);
  const worker = useRef(null);

  useEffect(() => {
    worker.current = new PoseWorker();
    worker.current.postMessage({ type: 'INIT' });

    worker.current.onmessage = (event) => {
      const { type, payload } = event.data;
      if (type === 'READY') {
        setIsWorkerReady(true);
      }
      if (type === 'RESULTS') {
        const canvasCtx = canvasRef.current.getContext('2d');
        const { poseLandmarks } = payload;
        canvasCtx.save();
        canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        if (poseLandmarks) {
          drawConnectors(canvasCtx, poseLandmarks, POSE_CONNECTIONS, { color: '#00FF00', lineWidth: 4 });
          drawLandmarks(canvasCtx, poseLandmarks, { color: '#FF0000', lineWidth: 2 });
          if (sessionActive) {
            onPoseUpdate(poseLandmarks);
          }
        }
        canvasCtx.restore();
      }
    };

    return () => {
      worker.current.terminate();
    };
  }, [sessionActive, onPoseUpdate]);

  useEffect(() => {
    async function getCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera: ", err);
      }
    }
    getCamera();
  }, []);

  useEffect(() => {
    let animationFrameId;

    const processVideo = async () => {
      if (videoRef.current.readyState >= 3 && isWorkerReady) {
        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const imageData = ctx.getImageData(0, 0, video.videoWidth, video.videoHeight);
        worker.current.postMessage({ type: 'DETECT', payload: imageData });
      }
      animationFrameId = requestAnimationFrame(processVideo);
    };

    if (isWorkerReady) {
      processVideo();
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isWorkerReady]);

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="w-full h-auto rounded-lg"
        style={{ transform: 'scaleX(-1)' }}
        onLoadedMetadata={() => {
          canvasRef.current.width = videoRef.current.videoWidth;
          canvasRef.current.height = videoRef.current.videoHeight;
        }}
      />
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full"
        style={{ transform: 'scaleX(-1)' }}
      />
    </div>
  );
};

export default CameraFeed;
