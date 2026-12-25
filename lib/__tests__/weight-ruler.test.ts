import { dragSample, rulerRelease, settlePosition } from '../weight-ruler';

const swipe = { start: 150, x: 70, time: 100, velocity: 2, moved: true };
function release(dx = 80, delay = 10, reduced = false, velocity = 2) {
  return rulerRelease(
    { ...swipe, velocity },
    150 - dx,
    100 + delay,
    100,
    8,
    0,
    200,
    reduced,
  );
}
it('tracks direction and filters velocity using the V11 samples', () => {
  const first = dragSample({ ...swipe, velocity: 0 }, 50, 110);
  expect(first.velocity).toBeCloseTo(1.24);
  expect(dragSample(first, 90, 120).velocity).toBeLessThan(0);
  expect(dragSample(first, 50, 110).velocity).toBe(first.velocity);
});
it('coasts only after a recent, fast, long swipe, respecting reduced motion', () => {
  expect(release()).toEqual({ from: 110, to: 133 });
  expect(release(-80, 10, false, -2).to).toBe(67);
  expect(release(44).to).toBe(106);
  expect(release(80, 65).to).toBe(110);
  expect(release(80, 10, true).to).toBe(110);
  expect(release(80, 10, false, 0.48).to).toBe(110);
});
it('limits travel and lands on the exact final division without overshoot', () => {
  expect(release(80, 10, false, 100).to).toBe(200);
  expect(release(-80, 10, false, -100).to).toBe(0);
  expect(rulerRelease(swipe, 70, 105, 0, 8, 0, 999, false).to).toBe(33);
  expect(rulerRelease(swipe, 70, 105, 0, 8, 0, 3, false).to).toBe(3);
  expect(settlePosition(22, 5, 0)).toBe(22);
  expect(settlePosition(22, 5, 100)).toBeLessThan(15);
  expect(settlePosition(22, 5, 490)).toBe(5);
  expect(settlePosition(0, 95, 490)).toBe(95);
});
