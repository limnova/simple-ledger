import type { ImageSourcePropType } from 'react-native';

const covers = [
  () => require('../../assets/images/months/ledger-01.jpg'),
  () => require('../../assets/images/months/ledger-02.jpg'),
  () => require('../../assets/images/months/ledger-03.jpg'),
  () => require('../../assets/images/months/ledger-04.jpg'),
  () => require('../../assets/images/months/ledger-05.jpg'),
  () => require('../../assets/images/months/ledger-06.jpg'),
  () => require('../../assets/images/months/ledger-07.jpg'),
  () => require('../../assets/images/months/ledger-08.jpg'),
  () => require('../../assets/images/months/ledger-09.jpg'),
  () => require('../../assets/images/months/ledger-10.jpg'),
  () => require('../../assets/images/months/ledger-11.jpg'),
  () => require('../../assets/images/months/ledger-12.jpg'),
] as const;

export function getMonthlyCover(month: number): ImageSourcePropType {
  const index = Math.min(Math.max(Math.trunc(month), 1), 12) - 1;
  return covers[index]();
}
