import { TaskModuleExecStatus } from '@slt/utils';
import { TaskManagementType } from '@slt/utils';
import BasePollingHandler from './basePollingHandler';
import { type TaskCenterPollingDataItem } from '@slt/services';
import {
  globalResultHandlerRegistry,
  type NotificationInstance,
} from '@/layout/mainLayout/components/globalPolling/registry';
import SyncFailGoodsModal from '../biz/syncStoreProductImageModal/SyncFailGoodsModal';
import { parseJSON } from '@slt/base-utils';

interface FailListItem {
  failMsg?: string;
  goodsName?: string;
  goodsNo?: string;
}
interface FailInfo {
  failedList?: FailListItem[];
  shopLogo?: string;
  shopName?: string;
}

//最基础的轮询任务，只需要实现updateModalProps方法即可
class SyncStoreGoodsImage extends BasePollingHandler {
  readonly taskType = TaskManagementType.同步店铺商品图片;
  protected title = '同步店铺商品图片';

  // 必须实现的方法，用于更新弹窗内容
  updateModalProps(data?: TaskCenterPollingDataItem): void {
    this.componentsProps = {
      total: data?.processTotalNum ?? 0,
      success: data?.processSuccessNum ?? 0,
      fail: data?.processFailNum ?? 0,
      showProgress: false,
      showDownloadGif: true,
      actionText: '系统同步',
      status: data?.taskStatus,
      showTaskCenter: true,
    };
  }

  protected renderFooter: (
    data?: TaskCenterPollingDataItem,
    status?: TaskModuleExecStatus,
    api?: NotificationInstance,
  ) => Array<React.ReactNode> | undefined = (data, status) => {
    const failInfo: FailInfo = parseJSON(data?.failListJson || '{}') || {};

    return status === TaskModuleExecStatus.已完成 &&
      failInfo?.failedList?.length
      ? [
          <SyncFailGoodsModal
            key="sync-fail-modal"
            shopInfo={{
              shopLogo: failInfo?.shopLogo,
              shopName: failInfo?.shopName,
            }}
            failList={failInfo?.failedList}
          />,
        ]
      : [];
  };
}

export const syncStoreGoodsImage = new SyncStoreGoodsImage();

globalResultHandlerRegistry.register(syncStoreGoodsImage);
