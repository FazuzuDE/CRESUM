import {
  useScrollReturn,
  type ScrollReturn,
} from '@/components/useScrollReturn';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

const { act, create } = jest.requireActual('react-test-renderer');

it('shows down at the top of scrollable content, then returns to sections and the top', async () => {
  const scrollTo = jest.fn();
  let control!: ScrollReturn;
  function Example() {
    control = useScrollReturn(scrollTo);
    return null;
  }
  const scroll = (y: number) =>
    act(() =>
      control.onScroll({
        nativeEvent: { contentOffset: { y } },
      } as NativeSyntheticEvent<NativeScrollEvent>),
    );
  let view!: ReturnType<typeof create>;
  await act(async () => {
    view = create(<Example />);
  });
  try {
    act(() => {
      control.setViewport(400);
      control.setContent(400);
    });
    expect(control.visible).toBe(false);
    act(() => control.setContent(3200));
    expect(control).toMatchObject({ visible: true, atTop: true });
    act(() => control.jump());
    expect(scrollTo).toHaveBeenLastCalledWith(2800, expect.any(Boolean));
    act(() => control.register('second', 320));
    scroll(2800);
    expect(control).toMatchObject({ visible: true, atTop: false });
    act(() => control.jump());
    expect(scrollTo).toHaveBeenLastCalledWith(320, expect.any(Boolean));
    act(() => control.jump());
    expect(scrollTo).toHaveBeenLastCalledWith(0, expect.any(Boolean));
    scroll(0);
    expect(control).toMatchObject({ atTop: true, toTop: false });

    act(() => control.setContent(450));
    act(() => control.jump());
    expect(scrollTo).toHaveBeenLastCalledWith(50, expect.any(Boolean));

    scroll(50);
    act(() => control.setContent(401));
    expect(control.visible).toBe(false);
    const calls = scrollTo.mock.calls.length;
    act(() => control.jump());
    expect(scrollTo).toHaveBeenCalledTimes(calls);
    act(() => control.setContent(700));
    expect(control).toMatchObject({ visible: true, atTop: true });
    scroll(80);
    act(() => control.setViewport(720));
    expect(control.visible).toBe(false);
    act(() => control.setViewport(400));
    expect(control).toMatchObject({ visible: true, atTop: true });
  } finally {
    act(() => view.unmount());
  }
});
