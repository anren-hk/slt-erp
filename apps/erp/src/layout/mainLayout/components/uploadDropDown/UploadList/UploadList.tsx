import {
  Divider,
  Empty,
  Flex,
  IconFont,
  RightOutlined,
  Spin,
  Typography,
} from '@slt/base-ui';
import { useStyles } from './UploadList.style';
import { Color, Notice } from './type';
import { useCallback } from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { BossTaskImportListByPageDTO } from '@slt/services';

import { useUploadDropState } from '@/hooks/useUploadDropState';

type UploadDropDownProps = {
  /**加载loading */
  spinning?: boolean;
  /**导出/导入列表*/
  list: BossTaskImportListByPageDTO[];
  /**导入导出状态 */
  status: 'export' | 'import';
};

const DownLoadIcon = () => {
  return (
    <svg
      viewBox="0 0 1024 1024"
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      p-id="13875"
      width="20"
      height="20"
      cursor="pointer"
    >
      <path
        d="M761.6 435.2c-12.8-12.8-38.4-12.8-57.6 0L550.4 588.8V64c0-19.2-19.2-38.4-38.4-38.4s-38.4 19.2-38.4 38.4v524.8L313.6 435.2c-12.8-12.8-38.4-12.8-57.6 0-12.8 12.8-12.8 38.4 6.4 51.2l224 224c6.4 6.4 19.2 12.8 25.6 12.8 12.8 0 19.2-6.4 25.6-12.8l224-224c19.2-12.8 19.2-38.4 0-51.2z"
        fill="#588CED"
        p-id="13876"
      />
      <path
        d="M876.8 947.2H147.2c-51.2 0-96-44.8-96-96v-185.6c0-19.2 12.8-32 32-32s32 12.8 32 32v185.6c0 19.2 19.2 32 32 32h729.6c19.2 0 32-12.8 32-32v-185.6c0-19.2 12.8-32 32-32s32 12.8 32 32v185.6c0 57.6-38.4 96-96 96z"
        fill="#588CED"
        p-id="13877"
      />
    </svg>
  );
};

export const UploadList = (props: UploadDropDownProps) => {
  const { list = [], spinning = false, status } = props;
  const { styles, cx } = useStyles();
  const { openTab } = useOpenTab();
  const { openTaskModal } = useUploadDropState();
  const handleWatchMore = useCallback(() => {
    openTaskModal(false);
    if (status === 'import') {
      openTab(routerMap.importResult.route);
    } else {
      openTab(routerMap.exportResult.route);
    }
  }, [status, openTab, openTaskModal]);

  const showLink = (
    status: 'export' | 'import',
    taskStatus: Notice | undefined,
    fileUrl: string | undefined,
  ) => {
    if (status === 'import') {
      if (
        taskStatus === Notice['导入导出失败'] ||
        taskStatus === Notice['导入导出部分失败']
      ) {
        return (
          <Typography.Link href={fileUrl}>
            <DownLoadIcon />
          </Typography.Link>
        );
      } else {
        return null;
      }
    }

    if (status === 'export') {
      if (taskStatus === Notice['导入导出成功']) {
        return (
          <Typography.Link href={fileUrl}>
            <DownLoadIcon />
          </Typography.Link>
        );
      } else {
        return null;
      }
    }
  };

  const renderUploadList = (list: BossTaskImportListByPageDTO[]) => {
    if (list.length) {
      return list.map((uploadList, index) => {
        return (
          <Flex vertical key={index}>
            <Flex justify="space-between" align="center">
              <IconFont
                className="ml-xs mr-xs h-lg text-[36px]"
                type="icon-icon_excel"
              />
              <div className="w-[200px] text-ellipsis whitespace-nowrap">
                <div className="w-full overflow-hidden text-ellipsis whitespace-nowrap">
                  {uploadList.sourceFileName}
                </div>
                {/* 后端这个字段全返回的导出失败这四个字，对客户来说没啥用。暂时屏蔽 */}
                {/* {showFailReason(uploadList?.taskStatus, uploadList?.failReason)} */}
              </div>
              <div className="flex flex-grow justify-between pl-xl">
                <div
                  className={cx(
                    styles[
                      Color[
                        Notice[
                          uploadList.taskStatus as number
                        ] as keyof typeof Color
                      ] as keyof typeof styles
                    ],
                  )}
                >
                  {uploadList.status}
                </div>
                {showLink(status, uploadList.taskStatus, uploadList.fileUrl)}
              </div>
            </Flex>
            <Divider className="border-none" style={{ margin: '10px 0' }} />
          </Flex>
        );
      });
    } else {
      return (
        <div className="flex h-full w-full items-center justify-center">
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      );
    }
  };

  return (
    <div style={{ padding: '10px' }}>
      <Spin spinning={spinning}>
        {renderUploadList(list)}

        <Typography.Link
          className="flex w-full justify-center"
          onClick={handleWatchMore}
        >
          查看更多
          <RightOutlined />
        </Typography.Link>
      </Spin>
    </div>
  );
};
