import {
  Breadcrumb,
  Divider,
  Flex,
  Modal,
  Pagination,
  RightOutlined,
  Tabs,
  Typography,
  type ModalRef,
} from '@slt/base-ui';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import styles from './noticeModal.module.less';
import { useSetState } from 'ahooks';

import { useNoticeModalProvider } from '../IndexProvider';
import { useMutation } from '@slt/net-query';
import {
  announcementDetail,
  erpHomePageAllAnnouncementList,
} from '@slt/services';
import {
  PublishStatusTypeEnum,
  PushPageTypeEnum,
} from '@/pages/mallPromotionChannels/constants';
import type { CommonRecord } from '@slt/base-utils';
import type { NoticeModalRef } from './useNotice';

enum TitleEnum {
  AllNotice = '所有公告',
  VersionUpdate = '版本更新',
  SystemNotice = '系统公告',
}

enum NoticeTabKeyEnum {
  '所有公告' = '0',
  '版本更新' = '1',
  '系统公告' = '2',
}

type TabChildrenProps = {
  title: TitleEnum;
  source?: PushPageTypeEnum;
};

const TabChildren = forwardRef((props: TabChildrenProps, ref) => {
  const { title, source = PushPageTypeEnum.ERP首页 } = props;
  const { mutate: erpHomePageAllAnnouncementListMutate } = useMutation(
    erpHomePageAllAnnouncementList,
  );
  const { mutate: announcementDetailMutate } = useMutation(announcementDetail);

  const params = useNoticeModalProvider();
  const { noticeData, setNoticeData } = params;
  const { isDetail, id, noticeType, page, pageSize } = noticeData || {};

  const [detail, setDetail] = useSetState({
    title: '',
    content: '',
    publishTime: '',
  });
  const [noticeList, setNoticeList] = useState<CommonRecord[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (isDetail && id) {
      announcementDetailMutate({ id }).then(
        ({ data: { title, content, publishTime } }) => {
          setDetail({
            title,
            content,
            publishTime: publishTime ?? '未发布',
          });
        },
      );
    } else {
      erpHomePageAllAnnouncementListMutate({
        page,
        pageSize,
        types: noticeType === '0' ? [] : [Number(noticeType)],
        publishStatus: PublishStatusTypeEnum.已发布,
        source,
      }).then((res) => {
        setNoticeList(res.data.list);
        setTotal(res.data.total);
      });
    }
  }, [
    isDetail,
    noticeType,
    id,
    page,
    pageSize,
    announcementDetailMutate,
    setDetail,
    erpHomePageAllAnnouncementListMutate,
    source,
  ]);

  const handlePaginationChange = (page: number, pageSize: number) => {
    setNoticeData?.({
      page,
      pageSize,
    });
  };

  return (
    <>
      {isDetail ? (
        <>
          <Breadcrumb
            separator=">"
            items={[
              {
                className: 'breadcrumbNoticeTitle',
                title,
                onClick: () => {
                  setNoticeData?.({
                    noticeType,
                    isDetail: false,
                  });
                },
              },
              {
                className: 'breadcrumbNoticeDetail',
                title: '公告详情',
              },
            ]}
          />
          <Typography.Title className="text-center" level={3}>
            {detail.title}
          </Typography.Title>
          <div className="text-right">
            <Typography.Text type="secondary">
              {detail.publishTime}
            </Typography.Text>
          </div>

          <div dangerouslySetInnerHTML={{ __html: detail.content }} />
        </>
      ) : (
        <div>
          <div className="mt-[15px] h-[510px] overflow-auto pr-base">
            {noticeList.map((val, index) => {
              return (
                <Flex
                  key={index}
                  justify="space-between"
                  className="mb-base cursor-pointer border-b border-solid border-b-fill-secondary pb-base"
                  onClick={() => {
                    setNoticeData?.({
                      isDetail: true,
                      id: val.id,
                    });
                  }}
                >
                  <Typography.Text className="flex-1 pr-base text-sm" ellipsis>
                    {val.title}
                  </Typography.Text>
                  <Typography.Text className="text-sm" type="secondary">
                    {val.publishTime ?? '未发布'}
                  </Typography.Text>
                </Flex>
              );
            })}
          </div>
          <Flex justify="flex-end">
            <Pagination
              size="small"
              total={total}
              showSizeChanger
              showQuickJumper
              defaultPageSize={pageSize}
              pageSizeOptions={[10, 20, 50, 100]}
              onChange={handlePaginationChange}
            />
          </Flex>
        </div>
      )}
    </>
  );
});

type Props = {
  /** 公告引用位置(首页/选品市场) */
  source?: PushPageTypeEnum;
};

export const NoticeModal = forwardRef<NoticeModalRef, Props>((props, ref) => {
  const { source } = props;
  const params = useNoticeModalProvider();
  const { noticeData, setNoticeData } = params;
  const { noticeType: activeKey } = noticeData || {};

  const modalRef = useRef<ModalRef>(null);

  useImperativeHandle(ref, () => ({
    onOpen: () => modalRef?.current?.onOpen?.(), // 打开 Modal
  }));

  const handleSetNoticeData = useCallback(
    (key: string) => {
      setNoticeData?.({
        noticeType: key,
        page: 1,
        pageSize: 10,
        isDetail: false,
      });
    },
    [setNoticeData],
  );

  return (
    <Modal
      maskArea="body"
      type="view"
      size="l"
      title="公告"
      ref={modalRef}
      className={styles.noticeModalContainer}
      onCancel={() => handleSetNoticeData('0')}
      trigger={
        <Typography.Text type="secondary" className="cursor-pointer text-sm">
          更多
          <RightOutlined className="ml-xxs" />
        </Typography.Text>
      }
      footer={false}
      onBeforeTrigger={async () => {
        return true;
      }}
    >
      <div className="notice-modal-content">
        <Tabs
          activeKey={activeKey}
          destroyInactiveTabPane
          tabPosition="left"
          onChange={(key: string) => handleSetNoticeData(key)}
          items={[
            {
              key: NoticeTabKeyEnum.所有公告,
              label: TitleEnum.AllNotice,
              children: (
                <TabChildren title={TitleEnum.AllNotice} source={source} />
              ),
            },
            {
              key: NoticeTabKeyEnum.版本更新,
              label: TitleEnum.VersionUpdate,
              children: (
                <TabChildren title={TitleEnum.VersionUpdate} source={source} />
              ),
            },
            {
              key: NoticeTabKeyEnum.系统公告,
              label: TitleEnum.SystemNotice,
              children: (
                <TabChildren title={TitleEnum.SystemNotice} source={source} />
              ),
            },
          ]}
        />
      </div>
    </Modal>
  );
});
