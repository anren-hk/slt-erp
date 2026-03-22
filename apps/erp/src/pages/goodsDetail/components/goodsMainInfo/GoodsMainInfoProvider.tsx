import { createContext, useContext } from 'react';

type GoodsMainInfoProviderInitValues = {
  setThumbnailView?: (imgSrc: string) => void;
  setMagnifierCurrentIndex?: (index: number | null) => void;
  setSkuListCurrentIndex?: (index: number | null) => void;
};

export const GoodsMainInfoProvider =
  createContext<GoodsMainInfoProviderInitValues>({});

export const useGoodsMainInfoProvider = () => useContext(GoodsMainInfoProvider);
