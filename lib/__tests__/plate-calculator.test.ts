import { calculatePlateLoad, defaultPlateSetup } from '../plate-calculator';

it('uses whole available pairs and finds a combination a greedy choice misses', () => {
  const setup = { bar: '20', pairs: ['0', '1', '1', '1'] };
  const perSide = [
    { weight: 15, count: 1 },
    { weight: 10, count: 1 },
  ];
  expect(calculatePlateLoad('70', setup, 'kg')).toEqual({
    kind: 'load',
    exact: true,
    totalWeight: '70',
    perSide,
  });
  expect(calculatePlateLoad('71', setup, 'kg')).toEqual({
    kind: 'load',
    exact: false,
    totalWeight: '70',
    perSide,
  });
});

it('prefers fewer plates and caps the result at the available stock', () => {
  const setup = { bar: '20', pairs: ['0', '1', '0', '2'] };
  expect(calculatePlateLoad('60', setup, 'kg')).toMatchObject({
    perSide: [{ weight: 20, count: 1 }],
  });
  expect(calculatePlateLoad('500', setup, 'kg')).toMatchObject({
    exact: false,
    totalWeight: '100',
    perSide: [
      { weight: 20, count: 1 },
      { weight: 10, count: 2 },
    ],
  });
});

it('uses pound inventory and preserves an exact fractional bar weight', () => {
  expect(calculatePlateLoad('١٣٥', defaultPlateSetup('lb'), 'lb')).toEqual({
    kind: 'load',
    exact: true,
    totalWeight: '135',
    perSide: [{ weight: 45, count: 1 }],
  });
  const setup = { bar: '17,375', pairs: ['0', '0', '0', '0', '0', '1'] };
  expect(calculatePlateLoad('22.375', setup, 'kg')).toMatchObject({
    exact: true,
    totalWeight: '22.375',
    perSide: [{ weight: 2.5, count: 1 }],
  });
  expect(calculatePlateLoad('22.37499', setup, 'kg')).toMatchObject({
    exact: false,
    totalWeight: '17.375',
    perSide: [],
  });
});

it('distinguishes an empty bar, a target below the bar and invalid inputs', () => {
  const setup = { bar: '20', pairs: [''] };
  expect(calculatePlateLoad('20', setup, 'kg')).toEqual({
    kind: 'load',
    exact: true,
    totalWeight: '20',
    perSide: [],
  });
  expect(calculatePlateLoad('19.99', setup, 'kg')).toEqual({
    kind: 'below-bar',
  });
  expect(calculatePlateLoad('', setup, 'kg')).toBeUndefined();
  expect(
    calculatePlateLoad('50', { ...setup, bar: '0' }, 'kg'),
  ).toBeUndefined();
  expect(
    calculatePlateLoad('50', { ...setup, pairs: ['1.5'] }, 'kg'),
  ).toBeUndefined();
});
