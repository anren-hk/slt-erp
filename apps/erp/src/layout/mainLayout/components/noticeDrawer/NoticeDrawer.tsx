// 消息中心的Drawer
import {
  Badge,
  BellOutlined,
  Button,
  CloseOutlined,
  Drawer,
  Flex,
  IconFont,
  Pagination,
  Spin,
  Tabs,
  Tooltip,
} from '@slt/base-ui';
import { useStyles } from './NoticeDrawer.style';
import { NoticeListContent } from './noticeList/NoticeList';
import { useNoticeDrawer } from './useNoticeDrawer';
import { useEffect } from 'react';

type NoticeDrawerType = {
  /**宽度 */
  width?: number;
};

export const NoticeDrawer = (props: NoticeDrawerType) => {
  const { width = 850 } = props;
  const { styles } = useStyles();
  const {
    open,
    spin,
    readTab,
    noticeList,
    tabParams,
    pageParams,
    total,
    count,
    tabItem,
    noticeLeftArrayBadge,
    onClose,
    showDrawer,
    LeftTabChange,
    TopTabChange,
    batchMarkRead,
    batchRead,
    handleCheckboxChange,
    handleMarkRead,
    handleLinkToWatch,
    handlePaginationChange,
    reloadMessageCenterNoReadCount,
  } = useNoticeDrawer();

  useEffect(() => {
    const intervalId = setInterval(() => {
      reloadMessageCenterNoReadCount();
    }, 30000);

    // 清除定时器
    return () => {
      clearInterval(intervalId);
    };
  }, [reloadMessageCenterNoReadCount]);

  return (
    <>
      {/* drawer不支持Tooltip，因为Badge没有包裹drawer到里面 */}
      <Tooltip overlayStyle={{ zIndex: 1999 }} title="消息中心">
        <Badge count={count} className={styles.custom_badge}>
          <div onClick={showDrawer}>
            <IconFont
              type="icon-BellTwoTone1"
              className="text-[20px] text-primary"
            />
          </div>
        </Badge>
      </Tooltip>

      <Drawer
        title="消息中心"
        open={open}
        width={width}
        onClose={onClose}
        destroyOnClose
        closeIcon={false}
        className={styles.drawer_padding}
        rootClassName={styles.drawer_root}
        extra={<CloseOutlined onClick={onClose} />}
      >
        <Spin spinning={spin} wrapperClassName={styles.spinNestedLoading}>
          <Flex className="h-full">
            {/* 抽屉左侧tab */}
            <div className={styles.drawer_left}>
              <Tabs
                activeKey={tabParams.messageType}
                tabPosition="left"
                items={noticeLeftArrayBadge}
                className={styles.tab_align}
                onChange={LeftTabChange}
              />
            </div>

            {/* 抽屉右侧 */}
            <div className={styles.drawer_right}>
              <Flex justify="space-between" className="h-full" vertical>
                <Tabs
                  activeKey={tabParams.read}
                  items={tabItem}
                  onChange={TopTabChange}
                />
                {/* 抽屉右侧头部按钮 */}
                {readTab ? (
                  <div className="drawer_right_header">
                    <Flex gap="small" wrap>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={batchMarkRead}
                      >
                        批量标记已读
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={batchRead}
                      >
                        一键已读
                      </Button>
                    </Flex>
                  </div>
                ) : null}

                {/* 抽屉右侧内容（添加滚动） */}
                <div className="flex-grow pt-base">
                  <NoticeListContent
                    list={noticeList}
                    tab={tabParams.messageType}
                    handleCheckboxChange={handleCheckboxChange}
                    handleMarkRead={handleMarkRead}
                    handleLinkToWatch={handleLinkToWatch}
                    readTab={readTab}
                  />
                </div>

                {/* 抽屉底部分页 */}
                <div className="drawer_right_footer">
                  <Flex justify="flex-end" className="h-full p-ms">
                    <Pagination
                      size="small"
                      total={total}
                      pageSize={pageParams.pageSize}
                      current={pageParams.page}
                      showSizeChanger
                      showQuickJumper
                      pageSizeOptions={[10, 20, 50, 100]}
                      onChange={handlePaginationChange}
                    />
                  </Flex>
                </div>
              </Flex>
            </div>
          </Flex>
        </Spin>
      </Drawer>
    </>
  );
};
