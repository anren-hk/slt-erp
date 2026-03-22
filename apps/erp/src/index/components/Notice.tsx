import {
  AnnouncementTypeEnum,
  PushPageTypeEnum,
} from '@/pages/mallPromotionChannels/constants';
import { Badge, Empty, Flex, Spin, Typography } from '@slt/base-ui';
import { NoticeModalProvider } from '../IndexProvider';
import { useNotice } from './useNotice';
import { useEffect, useRef, useState } from 'react';
import { NoticeModal } from './NoticeModal';

export default function Notice() {
  const {
    noticeModalRef,
    noticeData,
    setNoticeData,
    readAnnouncement,
    announcementList,
    noticeLoading,
  } = useNotice(PushPageTypeEnum.ERP首页);

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  useEffect(() => {
    const element = containerRef.current;
    if (element) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          setContainerWidth(entry.contentRect.width - 24);
        }
      });

      resizeObserver.observe(element);

      return () => {
        if (element) {
          resizeObserver.unobserve(element);
        }
      };
    }
  }, []);

  return (
    <div className="relative min-h-[200px]" ref={containerRef}>
      <Flex
        justify="space-between"
        align="center"
        gap="small"
        className="pr-[8px]"
      >
        <Typography.Title level={4}>系统公告</Typography.Title>
        <NoticeModalProvider.Provider value={{ noticeData, setNoticeData }}>
          <NoticeModal ref={noticeModalRef} />
        </NoticeModalProvider.Provider>
      </Flex>
      <div className="absolute left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%]">
        <Spin spinning={noticeLoading}> </Spin>
      </div>
      {announcementList?.length ? (
        announcementList?.map((val) => {
          return (
            <Flex
              vertical
              gap={3}
              key={val.id}
              className="mt-[12px] cursor-pointer"
              onClick={() => {
                readAnnouncement(val.id, val.viewed);
                setNoticeData({
                  isDetail: true,
                  noticeType: String(val.type),
                  id: val.id,
                });
                noticeModalRef?.current?.onOpen?.();
              }}
            >
              <Badge dot={!val.viewed} offset={[5, 5]}>
                <div
                  style={{ width: `${containerWidth}px` }}
                  className="w-full overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  <Typography.Text strong={!val.viewed}>
                    【{val?.type ? AnnouncementTypeEnum[val.type] : ''}】
                    {val.title}
                  </Typography.Text>
                </div>
              </Badge>
              <Typography.Text className="pl-[6px]" type="secondary">
                {val.publishTime}
              </Typography.Text>
            </Flex>
          );
        })
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
    </div>
  );
}
