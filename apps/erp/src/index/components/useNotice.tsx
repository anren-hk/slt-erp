import type { PushPageTypeEnum } from '@/pages/mallPromotionChannels/constants';
import { useMutation, useQuery } from '@slt/net-query';
import {
  announcementActionType,
  erpHomePageAnnouncementList,
} from '@slt/services';
import { useSetState } from 'ahooks';
import { useRef } from 'react';
import type { NoticeDataDTO } from '../IndexProvider';

export type NoticeModalRef = {
  onOpen?: () => void;
};

export const useNotice = (source: PushPageTypeEnum) => {
  const noticeModalRef = useRef<NoticeModalRef>(null);
  const [noticeData, setNoticeData] = useSetState<NoticeDataDTO>({
    isDetail: false,
    noticeType: '0',
    id: '',
    page: 1,
    pageSize: 10,
  });

  const {
    data: announcementList,
    isLoading: noticeLoading,
    reload,
  } = useQuery(
    erpHomePageAnnouncementList({
      page: 1,
      pageSize: 3,
      source,
      publishStatus: 1,
    }),
  );

  const { mutate: mutateAnnouncementActionType } = useMutation(
    announcementActionType,
  );

  const readAnnouncement = (id: string | number, viewed?: number) => {
    if (!viewed) {
      mutateAnnouncementActionType({
        id,
        actionType: 3,
      }).then(() => {
        reload();
      });
    }
  };

  return {
    noticeModalRef,
    noticeData,
    setNoticeData,
    readAnnouncement,
    announcementList,
    noticeLoading,
  };
};
