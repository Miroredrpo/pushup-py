const DOWN_ANGLE_THRESHOLD = 70;
const UP_ANGLE_THRESHOLD = 160;
const MIN_DOWN_TIME_MS = 300; // 0.3 seconds

let repCount = 0;
let currentState = 'up'; // Initial state
let lastDownTime = null;

function calculateAngle(a, b, c) {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs(radians * 180.0 / Math.PI);
  if (angle > 180.0) {
    angle = 360 - angle;
  }
  return angle;
}

export function processPose(landmarks) {
  let averageAngle;
  if (landmarks.angle) {
    averageAngle = landmarks.angle;
  } else {
    const leftShoulder = landmarks[11];
    const leftElbow = landmarks[13];
    const leftWrist = landmarks[15];
    const rightShoulder = landmarks[12];
    const rightElbow = landmarks[14];
    const rightWrist = landmarks[16];

    if (leftShoulder && leftElbow && leftWrist && rightShoulder && rightElbow && rightWrist) {
      const leftAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
      const rightAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
      averageAngle = (leftAngle + rightAngle) / 2;
    }
  }

  if (averageAngle !== undefined) {
    // State machine logic
    if (currentState === 'up' && averageAngle < DOWN_ANGLE_THRESHOLD) {
      currentState = 'down';
      lastDownTime = new Date();
    } else if (currentState === 'down' && averageAngle > UP_ANGLE_THRESHOLD) {
      const now = new Date();
      if (lastDownTime && (now - lastDownTime) >= MIN_DOWN_TIME_MS) {
        repCount++;
      }
      currentState = 'up';
    }
  }

  return { repCount, currentState, lastDownTime };
}

export function __resetState() {
  repCount = 0;
  currentState = 'up';
  lastDownTime = null;
}
