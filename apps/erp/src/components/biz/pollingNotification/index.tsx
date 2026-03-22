import React, { useMemo } from 'react';
import type { FC, ReactNode } from 'react';
import {
  Progress,
  Button,
  Flex,
  TypographyV2,
  Image,
  IconFont,
  Condition,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { TaskModuleExecStatus } from '@slt/utils';
import { useUploadDropDown } from '@/layout/mainLayout/components/uploadDropDown/useUploadDropDown';
import { downloadGif, successAnimationGif, failAnimationGif } from '@slt/utils';

const { Link } = TypographyV2;

export type PollingNotificationSlotType = {
  position: 'top' | 'bottom';
  children: ReactNode | JSX.Element;
};

export interface PollingNotificationProps {
  /**
   * 总条数
   */
  total?: number;
  /**
   * 成功数量
   */
  success?: number;
  /**
   * 失败数量
   */
  fail?: number;
  /**
   * 任务执行状态
   */
  status?: TaskModuleExecStatus;
  /**
   * 是否显示进度条
   */
  showProgress?: boolean;
  /**
   * 取消按钮文本
   */
  cancelText?: string;
  /***
   * actionText
   */
  actionText?: string;
  /**
   * 取消按钮点击事件
   */
  onCancel?: () => void;
  /**
   * 完成状态下的自定义按钮数组
   */
  actionButtons?: ReactNode[];
  /**
   * 底部提示文本（进行中状态下显示）
   */
  bottomTip?: ReactNode;
  showDownloadGif?: boolean;
  /***
   * 下称完成后显示的文本
   */
  successDownloadText?: string;
  slot?: Array<PollingNotificationSlotType>;
  /**是否展示任务中心快捷跳转 */
  showTaskCenter?: boolean;
  /***无进度条模式图标展示
   * @default 下载图标
   */
  customPollingIcon?: ReactNode;
  /***是否展示任务数量进度文案区域
   * 默认展示
   */
  showTaskCountArea?: boolean;
}

const useStyles = createStyles(({ css }) => ({
  container: css`
    width: 100%;
    background: white;
    margin-top: 16px;
  `,
}));

export const PollingNotification: FC<PollingNotificationProps> = ({
  actionText = '下载',
  total = 0,
  success = 0,
  fail = 0,
  status = TaskModuleExecStatus.进行中,
  showProgress = false,
  cancelText = '关闭',
  successDownloadText = '商品总数',
  onCancel,
  actionButtons = [],
  slot,
  showDownloadGif,
  showTaskCenter = false,
  customPollingIcon,
  showTaskCountArea = true,
}) => {
  const { styles, theme, cx } = useStyles();
  const statusGifMap = {
    [TaskModuleExecStatus.已完成]: successAnimationGif,
    [TaskModuleExecStatus.执行失败]: failAnimationGif,
    [TaskModuleExecStatus.进行中]: downloadGif,
  };
  const shouldShowGif = showDownloadGif && statusGifMap[status];
  const { slotTopRender, slotBottomRender } = useMemo(() => {
    if (!slot) {
      return { slotTopRender: [], slotBottomRender: [] };
    }
    return {
      slotTopRender: slot?.filter((item) => item.position === 'top'),

      slotBottomRender: slot?.filter((item) => item.position === 'bottom'),
    };
  }, [slot]);
  const { openTaskModal, handleTabChange } = useUploadDropDown();
  // 计算进度百分比
  const progressPercent = useMemo(() => {
    if (total <= 0) {
      return 0;
    }

    const completed = success + fail;
    return Math.floor((completed / total) * 100);
  }, [total, success, fail]);

  // 判断是否已完成
  const isCompleted = status === TaskModuleExecStatus.已完成;
  const isFailed = status === TaskModuleExecStatus.执行失败;

  // 获取进度条状态
  const progressStatus = useMemo(() => {
    if (isFailed) {
      return 'exception';
    }
    if (isCompleted) {
      return 'success';
    }
    return 'active';
  }, [isCompleted, isFailed]);

  // 获取进度条颜色
  const strokeColor = useMemo(() => {
    if (isFailed) {
      return theme.colorError;
    }
    if (isCompleted) {
      return theme.colorSuccess;
    }
    return theme.colorPrimary;
  }, [isCompleted, isFailed, theme]);

  return (
    <Flex gap={12} vertical className={cx(styles.container)}>
      <div
        className="border-[rgba(240, 240, 240, 1)] border-t"
        style={{ width: 'calc(100% + 48px)', marginLeft: -24 }}
      />

      {slotTopRender?.length && slotTopRender
        ? slotTopRender.map((el) => el?.children)
        : null}
      {shouldShowGif && !customPollingIcon ? (
        <Flex justify="center">
          <Image
            preview={false}
            src={statusGifMap[status]}
            height={36}
            width={36}
          />
        </Flex>
      ) : null}

      <Condition
        visible={
          status === TaskModuleExecStatus.进行中 &&
          !!customPollingIcon &&
          !showProgress
            ? true
            : false
        }
      >
        <Flex justify="center">{customPollingIcon}</Flex>
      </Condition>
      {/* 状态信息区域 */}
      {showTaskCountArea ? (
        <Flex gap={12} align="end" className="text-black/65">
          <Flex align="center">
            <span>
              {status === TaskModuleExecStatus.进行中
                ? `${actionText}中`
                : `${actionText}完成`}
              ，{successDownloadText}：
            </span>
            <span style={{ fontWeight: 'bold', fontSize: '16px' }}>
              {total}
            </span>
          </Flex>
          <Flex gap={4} align="center">
            <IconFont type="icon-wancheng" className="text-[16px]" />
            <span className="truncate">成功:</span>
            <span
              className="w-max-[50px] truncate"
              style={{
                fontWeight: 'bold',
                fontSize: '16px',
                display: 'inline-block',
              }}
            >
              {success}
            </span>
          </Flex>
          <Flex gap={4} align="center">
            <IconFont type="icon-shibai" className="text-[16px]" />
            <span className="truncate">失败:</span>
            <span
              className="w-max-[50px] truncate"
              style={{ fontWeight: 'bold', fontSize: '16px' }}
            >
              {fail}
            </span>
          </Flex>
        </Flex>
      ) : null}

      {/* 进度条区域 */}
      {showProgress ? (
        <Flex gap={8} className="w-full">
          <Progress
            percent={progressPercent}
            status={progressStatus}
            strokeColor={strokeColor}
            size="default"
          />
        </Flex>
      ) : null}

      {slotBottomRender?.length && slotBottomRender
        ? slotBottomRender.map((el) => el?.children)
        : null}

      {/* 底部区域 */}
      <Flex gap={8} justify="end" align="center" className="mt-sm w-full">
        {status === TaskModuleExecStatus.进行中 && showTaskCenter ? (
          <div className="text-sm text-description">
            关闭后，在屏幕右上角 【
            <Link
              onClick={() => {
                openTaskModal(true);
                handleTabChange('3');
              }}
            >
              任务中心
            </Link>
            】 查看结果
          </div>
        ) : null}

        <Flex gap={8}>
          <Button onClick={() => onCancel?.()}>{cancelText}</Button>
          {actionButtons?.length ? (
            <Flex gap={8}>
              {actionButtons.map((button, index) => (
                <React.Fragment key={index}>{button}</React.Fragment>
              ))}
            </Flex>
          ) : null}
        </Flex>
      </Flex>
    </Flex>
  );
};
