import { planImageResize } from '../image/imageData';

it('keeps safe images at original size', () => {
  expect(planImageResize(1000, 1000, 3_000_000)).toEqual({
    width: 1000,
    height: 1000,
    scale: 1,
    resized: false
  });
});

it('scales oversized images to fit the max pixel budget', () => {
  const plan = planImageResize(4000, 3000, 3_000_000);

  expect(plan.resized).toBe(true);
  expect(plan.width * plan.height).toBeLessThanOrEqual(3_010_000);
  expect(plan.scale).toBeLessThan(1);
});
