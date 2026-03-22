import { useMutation } from '@slt/net-query';
import { announcementDetailPopup, announcementActionType } from '@slt/services';
import { isEmpty } from 'lodash-es';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ModalOpenPriorityEnum } from '@/constants/common';
import { useModalOpenPriority } from '@/hooks/useModalOpenPriority';
import { NoticeSourceEnum } from './constants';

export const useAutomaticPopup = (source: number) => {
  const [autoPopupAnnouncement, setAutoPopupAnnouncement] = useState<
    any | null
  >([]);
  const [currentAnnouncementIndex, setCurrentAnnouncementIndex] =
    useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);
  const { mutate: mutateAnnouncementDetailPopup } = useMutation(
    announcementDetailPopup,
  );
  const { mutate: mutateAnnouncementPopupClose } = useMutation(
    announcementActionType,
  );

  const fetchAndCheckAnnouncement = useCallback(async () => {
    const { data } = await mutateAnnouncementDetailPopup({ source });
    if (!isEmpty(data)) {
      setAutoPopupAnnouncement(data ?? []);
      if (data.length > 0) {
        setShowModal(true);
        return true;
      }
    }
  }, [mutateAnnouncementDetailPopup, source]);

  useEffect(() => {
    /**
     * 首页的公告弹窗在useModalOpenPriority中触发
     * 选品市场的公告弹窗通过useEffect触发
     */
    if (source !== NoticeSourceEnum.Home) {
      fetchAndCheckAnnouncement();
    }
  }, [fetchAndCheckAnnouncement, source]);

  const { onCloseModal } = useModalOpenPriority({
    priority: ModalOpenPriorityEnum.NoticeModal,
    showModal: fetchAndCheckAnnouncement,
    onCancel: () => setShowModal(false),
    disable: source === NoticeSourceEnum.MarketHome,
  });

  const handleAnnouncementClose = useCallback(
    async (noPrompt: boolean) => {
      const currentAnnouncement =
        autoPopupAnnouncement[currentAnnouncementIndex];
      if (noPrompt) {
        await mutateAnnouncementPopupClose({
          id: currentAnnouncement.id,
          actionType: noPrompt ? 1 : 2,
        });
      }

      if (currentAnnouncementIndex < autoPopupAnnouncement.length - 1) {
        setCurrentAnnouncementIndex(currentAnnouncementIndex + 1);
      } else {
        setShowModal(false);
        onCloseModal();
      }
    },
    [
      autoPopupAnnouncement,
      currentAnnouncementIndex,
      mutateAnnouncementPopupClose,
      onCloseModal,
    ],
  );

  const currentAnnouncement = useMemo(() => {
    return autoPopupAnnouncement[currentAnnouncementIndex];
  }, [autoPopupAnnouncement, currentAnnouncementIndex]);

  return [showModal, handleAnnouncementClose, currentAnnouncement];
};
