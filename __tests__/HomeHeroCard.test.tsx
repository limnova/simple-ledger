import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { AmountMask } from '../src/components/ui/MoneyText';
import { NumText } from '../src/components/ui/NumText';
import { HomeHeroCard } from '../src/screens/home/HomeHeroCard';
import { useLedgerStore } from '../src/store/useLedgerStore';

const summary = {
  balance: -5000,
  expense: 15000,
  income: 10000,
  ratioPct: 150,
  onTogglePrivacy: jest.fn(),
};

describe('monthly balance card', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  afterEach(async () => {
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
      useLedgerStore.setState({ privacy: false });
    });
  });

  test('shows the full spending ratio above 100% and hides all figures in private mode', async () => {
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <HomeHeroCard {...summary} privacy={false} />,
      );
    });
    const figures = renderer.root.findAllByType(NumText);
    expect(
      figures.map(node => React.Children.toArray(node.props.children).join('')),
    ).toEqual(['-50.00', '150.00', '100.00', '150%']);

    await ReactTestRenderer.act(async () => {
      useLedgerStore.setState({ privacy: true });
      renderer.update(<HomeHeroCard {...summary} privacy />);
    });
    expect(renderer.root.findAllByType(NumText)).toHaveLength(0);
    expect(renderer.root.findAllByType(AmountMask)).toHaveLength(3);
  });

  test('omits the ratio when there is no income', async () => {
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <HomeHeroCard
          {...summary}
          balance={-15000}
          income={0}
          ratioPct={0}
          privacy={false}
        />,
      );
    });
    expect(renderer.root.findAllByType(NumText)).toHaveLength(3);
  });
});
