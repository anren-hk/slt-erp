import { Button, Condition, Flex, Typography } from '@slt/base-ui';
import type { CheckResultParams } from '@slt/services';
import { GlobalFailedReasonContent } from '../globalFailedReasonContent/GlobalFailedReasonContent';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import Lottie from 'lottie-react';
import SuccessLottie from '@/assets/animation/finish.json';
import FailLottie from '@/assets/animation/delect.json';
import { useUploadDropDown } from '@/layout/mainLayout/components/uploadDropDown/useUploadDropDown';

type OperationStatusNotificationProps = {
  failedReasonData?: CheckResultParams;
  /** 操作状态 */
  status?: 'success' | 'error' | 'polling';
  /** 状态内容文案 */
  statusText: string;
  /** 直接展示错误文案内容模块 */
  errorMessage?: React.ReactNode;
  /** 主按钮文字 */
  primaryBtnText?: string;
  /** 次按钮文字。传入会展示次级按钮 */
  defaultBtnText?: string;
  /** 自定义加载中的图标 */
  customPollingIcon?: React.ReactNode;
  /** 自定义content */
  customContent?: React.ReactNode;
  /** 是否展示任务中心快捷跳转 */
  showTaskCenter?: boolean;
  /** 主按钮需要执行的操作 */
  handlePrimary?: () => void | Promise<void>;
  /** 次按钮需要执行的操作 */
  handleDefault?: () => void | Promise<void>;
};

/** 异步操作的notification中，统一的展示样式 */
export const OperationStatusNotification = (
  props: OperationStatusNotificationProps,
) => {
  const {
    failedReasonData,
    status = 'success',
    statusText,
    primaryBtnText,
    defaultBtnText,
    errorMessage,
    customContent,
    customPollingIcon,
    showTaskCenter,
    handlePrimary,
    handleDefault,
  } = props;
  const modalInstance = globalResultHandlerRegistry.modalInstance;

  const { openTaskModal, handleTabChange } = useUploadDropDown();

  const showGlobalFailedReason = () => {
    if (failedReasonData) {
      modalInstance?.info({
        styles: {
          mask: {
            zIndex: 3000,
          },
          wrapper: {
            zIndex: 3000,
          },
        },
        icon: null,
        width: '640px',
        height: '500px',
        title: '提示',
        okText: '确定',
        centered: true,
        destroyOnClose: true,
        content: (
          <GlobalFailedReasonContent
            failedReasonData={failedReasonData}
            defaultShowTips={false}
          />
        ),
      });
    }
  };

  const handleDefaultBtn = () => {
    void handleDefault?.();
    showGlobalFailedReason();
  };

  const handlePrimaryBtn = () => {
    void handlePrimary?.();
    if (!defaultBtnText && primaryBtnText && failedReasonData) {
      showGlobalFailedReason();
    }
  };

  const handleClickTaskCenter = () => {
    openTaskModal(true);
    handleTabChange('3');
  };

  if (customContent) {
    return (
      <Flex vertical align="center">
        {customContent}
      </Flex>
    );
  }

  return (
    <Flex vertical gap={12}>
      <Typography.Text className="mt-sm text-base">
        {statusText}
      </Typography.Text>
      {errorMessage ? (
        <Typography.Text className="mt-xxs w-full">
          {errorMessage}
        </Typography.Text>
      ) : null}
      <Flex align="center" justify="center">
        <Condition visible={status === 'polling' ? !!customPollingIcon : false}>
          {customPollingIcon}
        </Condition>
        <Condition visible={status === 'success'}>
          <Lottie
            loop={false}
            animationData={SuccessLottie}
            style={{ width: 56, height: 56 }}
          />
        </Condition>
        <Condition visible={status === 'error'}>
          <Lottie
            loop={false}
            animationData={FailLottie}
            style={{ width: 56, height: 56 }}
          />
        </Condition>
      </Flex>
      <Flex className="mt-xs w-full" justify="end" align="center">
        {status === 'polling' && showTaskCenter ? (
          <Typography.Text className="text-sm text-description">
            关闭后，在屏幕右上角【
            <Typography.Link onClick={handleClickTaskCenter}>
              任务中心
            </Typography.Link>
            】查看结果
          </Typography.Text>
        ) : null}

        {defaultBtnText ? (
          <Button onClick={handleDefaultBtn} className="ml-xs">
            {defaultBtnText}
          </Button>
        ) : null}
        {primaryBtnText ? (
          <Button type="primary" onClick={handlePrimaryBtn} className="ml-xs">
            {primaryBtnText}
          </Button>
        ) : null}
      </Flex>
    </Flex>
  );
};
