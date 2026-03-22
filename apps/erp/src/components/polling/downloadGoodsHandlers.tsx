import {
  globalResultHandlerRegistry,
  type NotificationInstance,
} from '@/layout/mainLayout/components/globalPolling/registry';
import {
  PollingNotification,
  type PollingNotificationProps,
  type PollingNotificationSlotType,
} from '@/components/biz/pollingNotification';
import { DownloadGoodsFailedDataModalContent } from '@/pages/storeGoods/components/DownloadStoreGoodsFailModal';
import { type PollingMsgConfig } from '@/store/type';
import {
  Button,
  Condition,
  Flex,
  GoodsImage,
  IconFont,
  Modal,
  Typography,
  msgSuccess,
} from '@slt/base-ui';
import {
  copyToClipboard,
  enumTransformArray,
  parseJSON,
} from '@slt/base-utils';
import type {
  StoreShopGoodsDownloadVo,
  TaskCenterPollingDataItem,
} from '@slt/services';
import {
  PLACEHOLDER,
  TaskManagementType,
  TaskModuleExecStatus,
} from '@slt/utils';
import React from 'react';
import {
  StoreGoodsDownLoadItemType,
  StoreGoodsDownLoadTimeType,
  StoreGoodsDownloadType,
  StoreGoodsDownOperateType,
} from '@/constants/common';

/** 按时间下载店铺商品时的条件 */
type DownloadByTimeConditionDTO = {
  /** 下载范围 */
  range?: string;
  /** 下载商品状态 */
  status?: string;
};

type DownloadGoodsTaskType =
  | TaskManagementType.按时间下载店铺商品
  | TaskManagementType.按商品ID下载店铺商品
  | TaskManagementType.按链接下载店铺商品
  | TaskManagementType.按时间下载并生成本地商品
  | TaskManagementType.按商品ID下载并生成本地商品
  | TaskManagementType.按链接下载并生成本地商品;

const taskCodeMap: Record<
  DownloadGoodsTaskType,
  {
    title: string;
    downloadType: StoreGoodsDownloadType;
  }
> = {
  [TaskManagementType.按时间下载店铺商品]: {
    title: '按时间下载店铺商品',
    downloadType: StoreGoodsDownloadType.按时间,
  },
  [TaskManagementType.按商品ID下载店铺商品]: {
    title: '按商品ID下载店铺商品',
    downloadType: StoreGoodsDownloadType.按ID,
  },
  [TaskManagementType.按链接下载店铺商品]: {
    title: '按链接下载店铺商品',
    downloadType: StoreGoodsDownloadType.按链接,
  },
  [TaskManagementType.按时间下载并生成本地商品]: {
    title: '按时间下载并生成本地商品',
    downloadType: StoreGoodsDownloadType.按时间,
  },
  [TaskManagementType.按商品ID下载并生成本地商品]: {
    title: '按商品ID下载并生成本地商品',
    downloadType: StoreGoodsDownloadType.按ID,
  },
  [TaskManagementType.按链接下载并生成本地商品]: {
    title: '按链接下载并生成本地商品',
    downloadType: StoreGoodsDownloadType.按链接,
  },
};

class DownloadGoodsPollingHandler {
  taskType: TaskManagementType; // 任务类型
  title: string = ''; // 店铺商品下载异步任务标题
  downloadTypeFront: StoreGoodsDownloadType = StoreGoodsDownloadType.按时间; // 店铺商品下载方式
  private downloadByTimeCondition?: DownloadByTimeConditionDTO = undefined; // 按时间下载店铺商品的条件
  private componentsProps: PollingNotificationProps = {
    total: 0,
    success: 0,
    fail: 0,
    showProgress: false,
    showDownloadGif: true,
    successDownloadText: '商品总数',
  };

  constructor({ taskCode }: { taskCode: DownloadGoodsTaskType }) {
    const info = taskCodeMap[taskCode];
    this.title = info.title;
    this.downloadTypeFront = info.downloadType;
    this.taskType = taskCode;
  }

  /**
   * 根据数据更新模态框属性和标题
   */
  private updateModalProps = (data?: StoreShopGoodsDownloadVo): void => {
    const {
      downItemType,
      downLoadTimeType,
      downTimeStart: start,
      downTimeEnd: end,
      total = 0,
      downItemSuccessNum = 0,
      downItemFailNum = 0,
    } = data || {};

    if (downItemType !== StoreGoodsDownLoadItemType.按链接或ID下载的商品) {
      // 按时间下载商品，需要显示下载的时间范围及商品状态

      /** 下载的商品状态 */
      const status = enumTransformArray(StoreGoodsDownLoadItemType)?.find(
        (el) => el.value === downItemType,
      )?.label;

      /** 下载的时间范围 */
      const timeRange = start && end ? `(${start}~${end})` : '';
      /** 下载的商品范围 */
      let range = '';

      switch (downLoadTimeType) {
        case StoreGoodsDownLoadTimeType.创建时间:
          range = `创建时间${timeRange}`;
          break;
        case StoreGoodsDownLoadTimeType.更新时间:
          range = `更新时间${timeRange}`;
          break;
        default:
          range = '全部商品';
          break;
      }

      this.downloadByTimeCondition = { status, range };
    }

    this.componentsProps = {
      total,
      success: downItemSuccessNum,
      fail: downItemFailNum,
      showProgress: false,
      showDownloadGif: true,
      successDownloadText:
        this.downloadTypeFront === StoreGoodsDownloadType.按链接
          ? '商品链接'
          : '商品总数',
    };
  };

  /**
   * 展示失败数据通知modal
   */
  private showLocalFailedModal = (
    type: 'download' | 'genLocal',
    data: StoreShopGoodsDownloadVo,
  ) => {
    const modal = globalResultHandlerRegistry.modalInstance;
    Modal?.destroyAll();
    const modalInstance = modal?.confirm({
      icon: null,
      title: type === 'download' ? '下载失败数据' : '生成本地商品失败数据',
      okText:
        this.downloadTypeFront === StoreGoodsDownloadType.按链接
          ? '复制商品链接'
          : '复制店铺商品ID',
      cancelText: '关闭',
      width: 800,
      centered: true,
      zIndex: 2051, // 失败数据弹窗层级应在Notification之上
      style: { minHeight: 200, maxHeight: 500 },
      content: (
        <DownloadGoodsFailedDataModalContent
          downloadTypeFront={this.downloadTypeFront}
          type={type}
          {...data}
        />
      ),
      onOk: async () => {
        if (this.downloadTypeFront === StoreGoodsDownloadType.按链接) {
          const urls = data?.downItemFailList
            ?.map((item) => item.platformItemUrl)
            .join('\n');
          await copyToClipboard(urls);
          msgSuccess('店铺商品链接已复制到剪贴板');
        } else {
          const dataSource =
            type === 'download'
              ? data?.downItemFailList
              : data?.generalSpuFailList;
          const ids = dataSource?.map((item) => item.platformItemId).join('\n');
          await copyToClipboard(ids);
          msgSuccess('店铺商品ID已复制到剪贴板');
        }

        modalInstance?.destroy();
      },
      footer: (_, { OkBtn, CancelBtn }) => (
        <>
          <CancelBtn />
          <OkBtn />
          {type === 'genLocal' ? (
            <Button
              type="primary"
              onClick={async () => {
                // 导出失败数据
                const ids = data?.generalSpuFailList
                  ?.map((item) => item.platformItemNo)
                  .join('\n');
                await copyToClipboard(ids);
                msgSuccess('店铺商品编码已复制到剪贴板');
                modalInstance?.destroy();
              }}
            >
              复制店铺商品编码
            </Button>
          ) : null}
        </>
      ),
    });
  };

  /**
   * 渲染店铺信息组件
   */
  private renderShopInfo = (
    data?: StoreShopGoodsDownloadVo,
  ): React.ReactNode => {
    const { platformLogoUrl, shopName } = data || {};
    return (
      <Flex gap={4} vertical className="p-xs" style={{ background: '#f5f5f5' }}>
        <Flex align="center" className="text-base">
          <Typography.Text>店铺名称：</Typography.Text>
          <Flex align="center" gap={4}>
            <Condition visible={!!platformLogoUrl}>
              <GoodsImage size="small" src={platformLogoUrl} />
            </Condition>
            <Typography.Text className="text-description">
              {shopName || PLACEHOLDER}
            </Typography.Text>
          </Flex>
        </Flex>
        <Condition
          visible={this.downloadTypeFront === StoreGoodsDownloadType.按时间}
        >
          <Flex align="center" className="text-base">
            <Typography.Text>下载范围：</Typography.Text>
            <Flex align="center" gap={4} className="text-description">
              <Typography.Text className="text-description">
                {this.downloadByTimeCondition?.range || PLACEHOLDER}
              </Typography.Text>
            </Flex>
          </Flex>
          <Flex align="center" className="text-base">
            <Typography.Text>商品状态：</Typography.Text>
            <Flex align="center" gap={4} className="text-description">
              <Typography.Text className="text-description">
                {this.downloadByTimeCondition?.status || PLACEHOLDER}
              </Typography.Text>
            </Flex>
          </Flex>
        </Condition>
      </Flex>
    );
  };

  /**
   * 渲染本地商品生成统计组件
   */
  private renderLocalItemStats = (
    data?: StoreShopGoodsDownloadVo,
  ): React.ReactNode => (
    <Flex gap={16} align="end" className="text-black/65">
      <Flex gap={4} align="center">
        <Typography.Text className="">生成本地商品规格：</Typography.Text>
        <IconFont type="icon-wancheng" className="text-[16px]" />
        <Typography.Text className="inline-block truncate">
          成功:
        </Typography.Text>
        <Typography.Text
          className="w-max-[50px] truncate"
          style={{
            fontWeight: 'bold',
            fontSize: '16px',
            display: 'inline-block',
          }}
        >
          {data?.generalSpuSuccessNum ?? 0}
        </Typography.Text>
      </Flex>
      <Flex gap={4} align="center">
        <IconFont type="icon-shibai" className="text-[16px]" />
        <Typography.Text className="inline-block truncate">
          失败:
        </Typography.Text>
        <Typography.Text
          className="w-max-[50px] truncate"
          style={{
            fontWeight: 'bold',
            fontSize: '16px',
            display: 'inline-block',
          }}
        >
          {data?.generalSpuFailNum ?? 0}
        </Typography.Text>
      </Flex>
    </Flex>
  );

  /**
   * 构建通知插槽配置
   */
  private buildNotificationSlots = (data?: StoreShopGoodsDownloadVo) => {
    const slots: PollingNotificationSlotType[] = [
      {
        position: 'top',
        children: this.renderShopInfo(data),
      },
    ];

    if (
      data?.generateLocalItem === StoreGoodsDownOperateType.下载并生成本地商品
    ) {
      slots.push({
        position: 'bottom',
        children: this.renderLocalItemStats(data),
      });
    }

    return slots;
  };

  /**
   * 获取通知状态
   */
  private getNotificationStatus = (data?: StoreShopGoodsDownloadVo) =>
    data?.message === '商品同步完成'
      ? TaskModuleExecStatus.已完成
      : TaskModuleExecStatus.进行中;

  /**
   * 处理通知取消事件
   */
  private handleNotificationCancel = (
    taskId: string,
    api: NotificationInstance,
  ) => {
    globalResultHandlerRegistry.markDismissed(taskId);
    api?.destroy(taskId);
  };

  /**
   * 打开通知
   */
  private openNotification = (
    taskId: string,
    data?: StoreShopGoodsDownloadVo,
  ) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    api.open({
      key: taskId,
      duration: 0,
      className: 'notification-polling-global',
      message: (
        <Typography.Text className="text-lg font-strong">
          {this.title}
        </Typography.Text>
      ),
      style: { width: 580 },
      placement: 'bottomRight',
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <PollingNotification
          {...this.componentsProps}
          status={this.getNotificationStatus(data)}
          slot={this.buildNotificationSlots(data)}
          onCancel={() => this.handleNotificationCancel(taskId, api)}
        />
      ),
    });
  };

  onStart = (payload: { taskId: string; data?: TaskCenterPollingDataItem }) => {
    const { taskId, data } = payload;
    const {
      extendedParam,
      processTotalNum = 0,
      processSuccessNum = 0,
      processFailNum = 0,
    } = data || {};
    const taskInfo = (parseJSON(extendedParam) ||
      {}) as StoreShopGoodsDownloadVo;

    const newData = {
      ...taskInfo,
      total: processTotalNum,
      downItemSuccessNum: processSuccessNum,
      downItemFailNum: processFailNum,
    };
    this.updateModalProps(newData);
    this.openNotification(taskId, newData);
  };

  /**
   * 渲染成功状态下的操作按钮
   */
  private renderSuccessActionButtons = (data: StoreShopGoodsDownloadVo) => {
    const actionsButtonArr = [];
    if (data?.downItemFailList?.length > 0) {
      actionsButtonArr.push(
        <Button
          key="view-failed-data"
          className="ant-btn ant-btn-primary"
          onClick={() => this.showLocalFailedModal('download', data)}
          disabled={!data?.downItemFailList?.length}
        >
          查看下载失败数据
        </Button>,
      );
    }
    if (data?.generalSpuFailList?.length > 0) {
      actionsButtonArr.push(
        <Button
          key="view-local-failed-data"
          className="ant-btn ant-btn-primary"
          onClick={() => this.showLocalFailedModal('genLocal', data)}
        >
          查看生成本地商品失败数据
        </Button>,
      );
    }
    return actionsButtonArr;
  };

  onSuccess = (res: TaskCenterPollingDataItem, taskId: string) => {
    const data = (parseJSON(res?.failListJson) ||
      {}) as StoreShopGoodsDownloadVo;
    this.updateModalProps(data);
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    api.open({
      key: taskId,
      duration: 0,
      message: (
        <Typography.Text className="text-lg font-strong">
          {this.title}
        </Typography.Text>
      ),
      placement: 'bottomRight',
      style: { width: 580 },
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <PollingNotification
          {...this.componentsProps}
          status={
            data?.message === '商品同步失败'
              ? TaskModuleExecStatus.执行失败
              : TaskModuleExecStatus.已完成
          }
          onCancel={() => this.handleNotificationCancel(taskId, api)}
          slot={this.buildNotificationSlots(data)}
          actionButtons={this.renderSuccessActionButtons(data)}
        />
      ),
    });
  };

  onError = (error: unknown, taskId: string, msgConfig?: PollingMsgConfig) => {
    const api = globalResultHandlerRegistry.notificationInstance;
    if (!api) {
      return;
    }

    api.open({
      key: taskId,
      duration: 0,
      message: (
        <Typography.Text className="text-lg font-strong">
          {this.title}
        </Typography.Text>
      ),
      placement: 'bottomRight',
      onClose: () => globalResultHandlerRegistry.markDismissed(taskId),
      description: (
        <PollingNotification
          total={0}
          success={0}
          fail={0}
          status={TaskModuleExecStatus.执行失败}
          onCancel={() => this.handleNotificationCancel(taskId, api)}
        />
      ),
    });
  };
}

[
  TaskManagementType.按商品ID下载并生成本地商品,
  TaskManagementType.按链接下载并生成本地商品,
  TaskManagementType.按时间下载并生成本地商品,
  TaskManagementType.按商品ID下载店铺商品,
  TaskManagementType.按链接下载店铺商品,
  TaskManagementType.按时间下载店铺商品,
].forEach((code) => {
  globalResultHandlerRegistry.register(
    new DownloadGoodsPollingHandler({
      taskCode: code as DownloadGoodsTaskType,
    }),
  );
});
