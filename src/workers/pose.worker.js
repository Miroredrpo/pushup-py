import { Pose } from '@mediapipe/pose';

let pose;

self.onmessage = async (event) => {
  const { type, payload } = event.data;

  if (type === 'INIT') {
    pose = new Pose({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
      },
    });

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    pose.onResults((results) => {
      self.postMessage({ type: 'RESULTS', payload: results });
    });

    await pose.initialize();
    self.postMessage({ type: 'READY' });
  }

  if (type === 'DETECT') {
    if (pose) {
      await pose.send({ image: payload });
    }
  }
};
