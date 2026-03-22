import { createContext, useContext } from 'react';

export type NoticeDataDTO = {
  isDetail?: boolean;
  noticeType?: string;
  id?: string | number;
  page?: number;
  pageSize?: number;
};

export type NoticeModalProviderDTO = {
  noticeData?: NoticeDataDTO;
  setNoticeData?: (noticeData: NoticeDataDTO) => void;
};

export const NoticeModalProvider = createContext<NoticeModalProviderDTO>({});

export const useNoticeModalProvider = () => useContext(NoticeModalProvider);
