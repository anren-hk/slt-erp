import type { Dispatch, SetStateAction } from 'react';
import type {
  MarketQueryListData,
  MarketQuerySelectedValue,
} from './MarketQuery.type';

export type MarketQuerySelectedProps = {
  type: MarketQueryListData['type'];
  name: string;
  title: string;
  items: MarketQueryListData['items'];
  defaultLabel?: string;
};
