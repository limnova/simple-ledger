import React from 'react';
import { AppState, Image, type AppStateStatus } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { useTodayKey } from '../src/hooks/useTodayKey';
import { getMonthlyCover } from '../src/screens/home/monthlyCovers';

function Cover() {
  const { currentMo } = useTodayKey({ refreshAtMidnight: true });
  return <Image source={getMonthlyCover(currentMo.m)} />;
}

test('keeps the local cover current at midnight and after resuming', async () => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 11, 31, 23, 59, 59));
  let onChange: (state: AppStateStatus) => void;
  const remove = jest.fn();
  const subscription = jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((_event, listener) => {
      onChange = listener as typeof onChange;
      return { remove };
    });
  let renderer: ReactTestRenderer.ReactTestRenderer;
  const source = () => renderer.root.findByType(Image).props.source;
  try {
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Cover />);
    });
    expect(source()).toBe(require('../src/assets/images/months/ledger-12.jpg'));
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(source()).toBe(require('../src/assets/images/months/ledger-01.jpg'));
    await ReactTestRenderer.act(async () => {
      onChange('background');
      jest.setSystemTime(new Date(2027, 2, 1, 8));
      onChange('active');
    });
    expect(source()).toBe(require('../src/assets/images/months/ledger-03.jpg'));
  } finally {
    await ReactTestRenderer.act(async () => renderer?.unmount());
    subscription.mockRestore();
    jest.useRealTimers();
  }
  expect(remove).toHaveBeenCalled();
});
