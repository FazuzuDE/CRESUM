import { RestExpiryFeedback } from '../rest-expiry-feedback';

const start = 100_000;
const rest = (deadline = start + 3000, id = 'workout') => ({
  id,
  restEndsAt: deadline,
});

beforeEach(() => jest.useFakeTimers({ now: start }));
afterEach(() => jest.useRealTimers());

it('emits once for the current foreground deadline, independent of repeated commits', () => {
  const cue = jest.fn();
  const feedback = new RestExpiryFeedback(cue);
  feedback.setForeground(true);
  feedback.observe(rest());
  jest.advanceTimersByTime(2000);
  feedback.observe(rest());
  expect(cue).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1000);
  expect(cue).toHaveBeenCalledTimes(1);
  feedback.observe(rest());
  jest.setSystemTime(start);
  jest.advanceTimersByTime(6000);
  expect(cue).toHaveBeenCalledTimes(1);
  expect(jest.getTimerCount()).toBe(0);
});

it('does not replay expired or suspended deadlines, but observes a future resumed rest', () => {
  const cue = jest.fn();
  const feedback = new RestExpiryFeedback(cue);
  feedback.observe(rest(start - 1));
  feedback.setForeground(true);
  jest.advanceTimersByTime(1000);
  expect(cue).not.toHaveBeenCalled();
  feedback.observe(rest(start + 3000));
  feedback.setForeground(false);
  jest.advanceTimersByTime(4000);
  feedback.setForeground(true);
  jest.advanceTimersByTime(1000);
  expect(cue).not.toHaveBeenCalled();
  feedback.observe(rest(start + 9000));
  feedback.setForeground(false);
  jest.advanceTimersByTime(1000);
  feedback.setForeground(true);
  jest.advanceTimersByTime(2000);
  expect(cue).toHaveBeenCalledTimes(1);
});

it('replaces extended rests and ignores skipped, finished, cleared and switched deadlines', () => {
  const cue = jest.fn();
  const feedback = new RestExpiryFeedback(cue);
  feedback.setForeground(true);
  feedback.observe(rest());
  jest.advanceTimersByTime(2000);
  feedback.observe(rest(start + 6000));
  jest.advanceTimersByTime(2000);
  expect(cue).not.toHaveBeenCalled();
  feedback.observe({ id: 'workout' }); // skip
  jest.advanceTimersByTime(3000);
  expect(cue).not.toHaveBeenCalled();
  feedback.observe(rest(start + 9000));
  feedback.observe({ ...rest(start + 9000), finishedAt: start + 7000 });
  jest.advanceTimersByTime(3000);
  feedback.observe(rest(start + 12000));
  feedback.observe(null); // reset
  jest.advanceTimersByTime(3000);
  expect(cue).not.toHaveBeenCalled();
  feedback.observe(rest(start + 16000, 'first'));
  feedback.observe(rest(start + 19000, 'second'));
  jest.advanceTimersByTime(3000);
  expect(cue).not.toHaveBeenCalled();
  jest.advanceTimersByTime(3000);
  expect(cue).toHaveBeenCalledTimes(1);
});

it('rechecks the absolute deadline when the wall clock moves backwards', () => {
  const cue = jest.fn();
  const feedback = new RestExpiryFeedback(cue);
  feedback.setForeground(true);
  feedback.observe(rest());
  jest.advanceTimersByTime(1000);
  jest.setSystemTime(start - 5000);
  jest.advanceTimersByTime(7000);
  expect(cue).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1000);
  expect(cue).toHaveBeenCalledTimes(1);
});

it('isolates optional haptic failures and stops timers on unmount or background', () => {
  const cue = jest.fn(() => {
    throw Error('unavailable');
  });
  const feedback = new RestExpiryFeedback(cue);
  feedback.setForeground(true);
  feedback.observe(rest());
  expect(() => jest.advanceTimersByTime(3000)).not.toThrow();
  feedback.observe(rest(start + 6000));
  feedback.setForeground(false);
  expect(jest.getTimerCount()).toBe(0);
  jest.advanceTimersByTime(5000);
  expect(cue).toHaveBeenCalledTimes(1);
});
