import { NoticeModalProvider } from '@/index/IndexProvider';
import { useNotice } from '@/index/components/useNotice';
import { PushPageTypeEnum } from '@/pages/mallPromotionChannels/constants';
import { useUserInfo } from '@/store/system';
import {
  Avatar,
  Empty,
  Flex,
  IconFont,
  ScheduleOutlined,
  ShoppingCartOutlined,
  StarOutlined,
  Typography,
} from '@slt/base-ui';
import { MoreLink } from '../moreLink/MoreLink';
import { useStyles } from './UserQuickAccess.styles';
import { NoticeModal } from '@/index/components/NoticeModal';
import { useCallback } from 'react';
import type { ErpAnnouncementDTO } from '@slt/services';

const menuData = [
  {
    title: '待选品库',
    icon: <ShoppingCartOutlined />,
    navigateTo: '/goodsCandidatePool',
  },
  {
    title: '已选品',
    icon: <ScheduleOutlined />,
    navigateTo: '/distributionGoodsMgmt',
  },
  {
    title: '我的收藏',
    icon: <StarOutlined />,
    navigateTo: '/myCollection',
  },
];

export const UserQuickAccess = () => {
  const { noticeModalRef, noticeData, setNoticeData, announcementList } =
    useNotice(PushPageTypeEnum.选品市场首页);

  const { styles } = useStyles();
  const userInfo = useUserInfo();

  const handleSetNoticeData = useCallback(
    (item: ErpAnnouncementDTO) => {
      setNoticeData({
        isDetail: true,
        noticeType: String(item.type),
        id: item.id,
      });
      noticeModalRef?.current?.onOpen?.();
    },
    [noticeModalRef, setNoticeData],
  );

  return (
    <Flex className="w-full" flex={1} vertical gap={16}>
      <Flex gap={6} align="center">
        <Avatar size={48} src={userInfo?.smallPhoto} />
        <Flex gap={4} vertical>
          <Typography.Text className={styles.userName}>
            {userInfo?.showName}
          </Typography.Text>
          <Typography.Text className={styles.greeting}>
            欢迎来到书链通选品市场
          </Typography.Text>
        </Flex>
      </Flex>
      <Flex
        flex={1}
        gap={16}
        vertical
        style={{ padding: '12px 8px', backgroundColor: 'white' }}
        className={styles.menuDataWrap}
      >
        <Flex justify="space-between">
          {menuData.map((menu) => (
            <Flex
              key={menu.title}
              className={styles.container}
              gap={4}
              vertical
              align="center"
              onClick={() => window.open(menu.navigateTo, '_blank')}
            >
              {menu.icon}
              <Typography.Text>{menu.title}</Typography.Text>
            </Flex>
          ))}
        </Flex>
        <Flex
          gap={8}
          flex={1}
          vertical
          className={styles.announcementContainer}
        >
          <Flex gap={4} align="center" justify="space-between">
            <Flex gap={4} align="center">
              <IconFont type="icon-gonggao" className="text-[24px]" />
              <Typography.Text className="text-error">市场公告</Typography.Text>
            </Flex>
            <NoticeModalProvider.Provider value={{ noticeData, setNoticeData }}>
              <NoticeModal
                ref={noticeModalRef}
                source={PushPageTypeEnum.选品市场首页}
              />
            </NoticeModalProvider.Provider>
          </Flex>
          {announcementList?.length ? (
            announcementList.map((ann) => (
              <Flex
                key={ann.title}
                className={styles.announcementItem}
                justify="space-between"
                onClick={() => handleSetNoticeData(ann)}
              >
                <Typography.Text
                  className="text-sm"
                  type="secondary"
                  ellipsis
                  title={ann.title}
                >
                  {ann.title}
                </Typography.Text>
                <MoreLink showText={false} />
              </Flex>
            ))
          ) : (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          )}
        </Flex>
      </Flex>
    </Flex>
  );
};
