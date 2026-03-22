import {
  Checkbox,
  Empty,
  Flex,
  IconFont,
  MinusOutlined,
  RightOutlined,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import { useStyles } from './NoticeList.style';
import type { NoticeList } from '../../../types';
import { Icon } from '../option';

type NoticeListType = {
  tab: string;
  /**信息列表 */
  list: NoticeList[];
  /**点击的tab */
  readTab: boolean;
  /**标记已读 */
  handleMarkRead: (notice: NoticeList) => void;
  /**去查看 */
  handleLinkToWatch: (notice: NoticeList) => void;
  /**复选框 */
  handleCheckboxChange: (check: boolean, notice: NoticeList) => void;
};

export const NoticeListContent = (props: NoticeListType) => {
  const {
    readTab = false,
    list = [],
    handleMarkRead,
    handleLinkToWatch,
    handleCheckboxChange,
  } = props;

  const { styles } = useStyles();

  // 渲染内容
  const renderContent = (list: NoticeList[]) => {
    if (list.length) {
      return list.map((notice, index) => (
        <div key={index} className={styles.content_item}>
          {/* 选择框 */}

          {readTab ? (
            <Checkbox
              checked={notice.checked}
              onChange={(e) => {
                handleCheckboxChange(e.target.checked, notice);
              }}
            />
          ) : null}

          {notice?.messageTypeDesc ? (
            <IconFont
              className="ml-xs h-lg text-[36px]"
              type={Icon[notice?.messageTypeDesc as keyof typeof Icon]}
            />
          ) : null}

          {/* 消息内容 */}
          <Flex gap="small" vertical className="w-full p-xs">
            <Flex justify="space-between" className="w-full">
              <Flex className="w-[540px]" justify="space-between">
                <div>
                  {`【${notice?.messageTypeDesc}】`}
                  <MinusOutlined />
                  <span className="text-base">{notice?.messageTitleDesc}</span>
                </div>
                <span>{notice?.gmtCreate}</span>
              </Flex>
            </Flex>
            <Flex className="flex w-full items-center justify-between">
              <Tooltip placement="bottom" title={notice?.messageContent}>
                <Typography.Text className="w-[400px] overflow-hidden text-ellipsis whitespace-nowrap text-sm text-[rgb(140,140,140)]">
                  &nbsp;&nbsp;
                  {notice?.messageContent}
                </Typography.Text>
              </Tooltip>
              <div className="flex flex-grow justify-end">
                {!notice.read ? (
                  <div className={styles.markReadButton}>
                    <Typography.Link
                      onClick={() => {
                        handleMarkRead(notice);
                      }}
                    >
                      标记已读
                    </Typography.Link>
                  </div>
                ) : null}

                <Typography.Link
                  onClick={() => {
                    handleLinkToWatch(notice);
                  }}
                >
                  去查看
                  <RightOutlined />
                </Typography.Link>
              </div>
            </Flex>
          </Flex>
        </div>
      ));
    } else {
      return (
        <div className="flex h-full w-full items-center justify-center">
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      );
    }
  };

  return (
    <>
      <Flex
        className="max-h-[calc(100vh-220px)] w-full overflow-y-auto"
        gap="small"
        wrap
      >
        {renderContent(list)}
      </Flex>
    </>
  );
};
