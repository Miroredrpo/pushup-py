import { describe, it, expect, beforeEach } from 'vitest';
import { processPose, __resetState } from './pushupLogic';

// Mock landmarks data structure
const createLandmarks = (angle) => {
  return { angle };
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

describe('pushupLogic', () => {
  beforeEach(() => {
    __resetState();
  });

  it('should start in the "up" state with 0 reps', () => {
    const { repCount, currentState } = processPose({ angle: 170 });
    expect(repCount).toBe(0);
    expect(currentState).toBe('up');
  });

  it('should transition from "up" to "down" when angle is below threshold', () => {
    processPose(createLandmarks(60));
    const { currentState } = processPose(createLandmarks(60));
    expect(currentState).toBe('down');
  });

  it('should not increment rep count when transitioning from "down" to "up" too quickly', async () => {
    processPose(createLandmarks(60));
    await delay(100);
    processPose(createLandmarks(170));
    const { repCount } = processPose(createLandmarks(170));
    expect(repCount).toBe(0);
  });

  it('should increment rep count after a valid down-to-up transition', async () => {
    processPose(createLandmarks(60));
    await delay(400);
    processPose(createLandmarks(170));
    const { repCount } = processPose(createLandmarks(170));
    expect(repCount).toBe(1);
  });

  it('should not count multiple reps for a single down-up cycle', async () => {
    processPose(createLandmarks(60));
    await delay(400);
    processPose(createLandmarks(170));
    processPose(createLandmarks(170));
    const { repCount } = processPose(createLandmarks(170));
    expect(repCount).toBe(1);
  });

  it('should handle multiple reps correctly', async () => {
    // Rep 1
    processPose(createLandmarks(60));
    await delay(400);
    processPose(createLandmarks(170));

    // Rep 2
    processPose(createLandmarks(60));
    await delay(400);
    processPose(createLandmarks(170));
    const { repCount } = processPose(createLandmarks(170));
    expect(repCount).toBe(2);
  });
});
