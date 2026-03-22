import { TaskModuleExecStatus } from '@slt/utils';
import { TaskManagementType } from '@slt/utils';
import BasePollingHandler from './basePollingHandler';
import { type TaskCenterPollingDataItem } from '@slt/services';
import {
  globalResultHandlerRegistry,
  type NotificationInstance,
} from '@/layout/mainLayout/components/globalPolling/registry';
import PublishFailGoodsModal from '@/pages/purchaseOrder/purchaseOrderList/publishCloudWarehouse/FailModal';
import { parseJSON } from '@slt/base-utils';

interface FailListItem {
  errorMsg?: string;
  billId?: string;
  billNo?: string;
}

//最基础的轮询任务，只需要实现updateModalProps方法即可
class PurchaseOrderPushWareHouse extends BasePollingHandler {
  readonly taskType = TaskManagementType.采购订单推送云仓;
  protected title = '采购订单推送云仓';

  // 必须实现的方法，用于更新弹窗内容
  updateModalProps(data?: TaskCenterPollingDataItem): void {
    this.componentsProps = {
      total: data?.processTotalNum ?? 0,
      success: data?.processSuccessNum ?? 0,
      fail: data?.processFailNum ?? 0,
      showProgress: false,
      showDownloadGif: true,
      actionText: '推送',
      successDownloadText: '单据总数',
      status: data?.taskStatus,
      showTaskCenter: true,
    };
  }

  protected renderFooter: (
    data?: TaskCenterPollingDataItem,
    status?: TaskModuleExecStatus,
    api?: NotificationInstance,
  ) => Array<React.ReactNode> | undefined = (data, status) => {
    const failInfo: FailListItem[] =
      parseJSON(data?.failListJson || '[]') || [];
    return status === TaskModuleExecStatus.已完成 && failInfo?.length
      ? [<PublishFailGoodsModal key="sync-fail-modal" failList={failInfo} />]
      : [];
  };
}

export const purchaseOrderPushWareHouse = new PurchaseOrderPushWareHouse();

globalResultHandlerRegistry.register(purchaseOrderPushWareHouse);
