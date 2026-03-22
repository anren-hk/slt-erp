import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  Divider,
  Flex,
  IconFont,
  Tag,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  bmsDistributionMallUpdate,
  type DistributionMallVO,
} from '@slt/services';
import { Fragment, useMemo, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { defaultCoopNoticeText, defaultNoticeText } from './constants';
import { EditCoopModal } from './EditCoopModal';
import { EditNoticeModal } from './EditNoticeModal';
import { ViewCoopModal } from './ViewCoopModal';

type Props = {
  className?: string;
  mallInfo: DistributionMallVO | undefined;
  editable?: boolean;
  reload?: () => Promise<unknown>;
};

/**
 * @description 分销商城公告
 * @author anye
 * @date 2024-12-25
 */
export const MarketAnnouncement = (props: Props) => {
  const { className, mallInfo, editable = false, reload } = props;
  /** 没有设置【公告】、且不能编辑时，则不显示【公告】 */
  const showNotice = editable || !!mallInfo?.notice;
  /** 当【合作前须知】【截单时间】【提供售后服务】均未添加时，则不显示【合作说明】 */
  const showCoopDesc =
    editable ||
    !!mallInfo?.precautionsBeforeCooperation ||
    !!mallInfo?.orderCutoffTime ||
    !!mallInfo?.afterSaleSupport;

  const { hasAuth: canEditCoop } = useAuthProps({
    authId: '719',
  });

  const { mutate: mutateDistributionMallUpdate } = useMutation(
    bmsDistributionMallUpdate,
  );

  const noticeContent = useMemo((): ReactNode => {
    if (!showNotice) {
      return null;
    }

    return (
      <Flex vertical={false} gap={8} align="center">
        <IconFont className="h-lg text-[35px]" type="icon-icon_gonggao" />

        <Typography.Text title={mallInfo?.notice} ellipsis>
          {mallInfo?.notice || (
            <Typography.Text className="text-description">
              {defaultNoticeText}
            </Typography.Text>
          )}
        </Typography.Text>

        <EditNoticeModal
          mallInfo={mallInfo}
          editable={editable}
          mutateDistributionMallUpdate={mutateDistributionMallUpdate}
          reload={reload}
        />
      </Flex>
    );
  }, [editable, mallInfo, mutateDistributionMallUpdate, reload, showNotice]);

  const coopDescContent = useMemo((): ReactNode => {
    if (!showCoopDesc) {
      return null;
    }

    return (
      <Flex className="w-full" vertical={false} align="center" gap={8}>
        <IconFont className="h-lg text-[70px]" type="icon-icon_hezuoshuoming" />

        <Typography.Text
          title={mallInfo?.precautionsBeforeCooperation}
          className="text-description"
          ellipsis
        >
          {mallInfo?.precautionsBeforeCooperation || (
            <Typography.Text className="text-description">
              {defaultCoopNoticeText}
            </Typography.Text>
          )}
        </Typography.Text>

        {mallInfo?.orderCutoffTime ? (
          <Fragment>
            <Divider type="vertical" />

            <Typography.Text className="shrink-0">截单时间：</Typography.Text>

            <Tag className="m-0" color="red">
              <ClockCircleOutlined />
              &nbsp;每天&nbsp;{mallInfo.orderCutoffTime}
            </Tag>
          </Fragment>
        ) : null}

        {mallInfo?.afterSaleSupport ? (
          <Fragment>
            <Divider type="vertical" />

            <Tag className="m-0" color="green">
              <CheckCircleOutlined />
              &nbsp;提供售后服务
            </Tag>
          </Fragment>
        ) : null}

        {editable && canEditCoop ? (
          <EditCoopModal
            mallInfo={mallInfo}
            trigger={(showModal) => {
              return (
                <Typography.Link className="ml-xs shrink-0" onClick={showModal}>
                  立即编辑
                </Typography.Link>
              );
            }}
            mutateDistributionMallUpdate={mutateDistributionMallUpdate}
            reload={reload}
          />
        ) : (
          <ViewCoopModal mallInfo={mallInfo} />
        )}
      </Flex>
    );
  }, [
    canEditCoop,
    editable,
    mallInfo,
    mutateDistributionMallUpdate,
    reload,
    showCoopDesc,
  ]);

  if (!showNotice && !showCoopDesc) {
    return null;
  }

  return (
    <div className={twMerge('flex flex-col bg-white px-sm py-xxs', className)}>
      {noticeContent}

      {showNotice && showCoopDesc ? (
        <Divider className="!my-xxs" type="horizontal" />
      ) : null}

      {coopDescContent}
    </div>
  );
};
