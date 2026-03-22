import { CaptureProductTypeEnum, TaskModuleExecStatus } from '@slt/utils';
import { TaskManagementType } from '@slt/utils';
import BasePollingHandler from './basePollingHandler';
import {
  type hubDockingErpDetailListDTO,
  type TaskCenterPollingDataItem,
} from '@slt/services';
import {
  globalResultHandlerRegistry,
  type NotificationInstance,
} from '@/layout/mainLayout/components/globalPolling/registry';
import SyncFailGoodsModal from '../biz/syncStoreProductImageModal/SyncFailGoodsModal';
import { parseJSON } from '@slt/base-utils';
import { ResultModal } from '@/pages/erpGoodsCaptureRecord/ResultModal';
import { Button, Condition, Flex, Typography } from '@slt/base-ui';
import dayjs from 'dayjs';

//最基础的轮询任务，只需要实现updateModalProps方法即可
class SyncManuallyScrapingProducts extends BasePollingHandler {
  readonly taskType = TaskManagementType.手动抓取Erp商品;
  protected title = '抓取ERP商品';

  // 必须实现的方法，用于更新弹窗内容
  updateModalProps(data?: TaskCenterPollingDataItem): void {
    this.componentsProps = {
      total: data?.processTotalNum ?? 0,
      success: data?.processSuccessNum ?? 0,
      fail: data?.processFailNum ?? 0,
      showProgress: false,
      showDownloadGif: true,
      actionText: '系统抓取',
      successDownloadText: '抓取商品',
      status: data?.taskStatus,
      showTaskCenter: true,
    };
  }

  protected buildNotificationSlots = (
    data?: TaskCenterPollingDataItem,
  ): Array<{
    position: 'top' | 'bottom';
    children: React.ReactNode;
  }> => {
    let parsedExtendedParam = {} as hubDockingErpDetailListDTO;

    if (data?.extendedParam) {
      parsedExtendedParam = parseJSON(
        data.extendedParam,
      ) as hubDockingErpDetailListDTO;
    }

    const {
      erpName = '',
      bizDesc = '',
      downloadGoodsType = '',
      beginTime = '',
      endTime = '',
      includeItemType = '',
    } = parsedExtendedParam;
    const formattedBeginTime = beginTime
      ? dayjs(beginTime).format('YYYY-MM-DD')
      : '';
    const formattedEndTime = endTime ? dayjs(endTime).format('YYYY-MM-DD') : '';
    return [
      {
        position: 'top',
        children: erpName ? (
          <Flex vertical>
            <Typography.Text>抓取ERP来源：{erpName}</Typography.Text>
            <Typography.Text>抓取商品类型：{bizDesc}</Typography.Text>
            <Typography.Text>
              抓取商品方式：{downloadGoodsType}{' '}
              {beginTime ? `（${formattedBeginTime}-${formattedEndTime}）` : ''}
            </Typography.Text>
            <Condition visible={!!includeItemType}>
              <Typography.Text>抓取商品属性：{includeItemType}</Typography.Text>
            </Condition>
            <Condition visible={!!data?.failReason}>
              <Typography.Text type="warning">
                失败原因：{data?.failReason}
              </Typography.Text>
            </Condition>
          </Flex>
        ) : (
          <></>
        ),
      },
    ];
  };

  protected renderFooter: (
    data?: TaskCenterPollingDataItem & { extendedParam?: string },
    status?: TaskModuleExecStatus,
    api?: NotificationInstance,
  ) => Array<React.ReactNode> | undefined = (data, status) => {
    const extendedParam = parseJSON(
      data?.extendedParam,
    ) as hubDockingErpDetailListDTO;

    return data?.taskStatus === TaskModuleExecStatus.已完成 &&
      data?.failListJson &&
      data?.processTotalNum > 0
      ? [
          <ResultModal
            key={data?.failListJson}
            dockingId={data?.failListJson}
            rowData={{
              ...extendedParam,
            }}
            triggerRender={<Button>查看结果</Button>}
          />,
        ]
      : [];
  };
}

export const syncManuallyScrapingProducts = new SyncManuallyScrapingProducts();

globalResultHandlerRegistry.register(syncManuallyScrapingProducts);
