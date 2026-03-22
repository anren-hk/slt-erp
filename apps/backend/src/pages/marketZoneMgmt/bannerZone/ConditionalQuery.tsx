import { Form, Space, useAuthProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BatchDropdown, QueryForm } from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type {
  BatchOperationResultVO,
  BmsBannerBossAddOrUpdateParams,
  BmsBannerBossDeleteParams,
  BmsBannerBossEnableParams,
  BmsBannerBossPageDTO,
} from '@slt/services';
import { MarketBannerZoneType } from '@slt/services';
import type { Dispatch } from 'react';
import { AddModal } from './AddModal';
import {
  bannerZoneSearchColumns,
  deleteBannerContent,
  disableBannerContent,
  enableBannerContent,
} from './columns';

type Props = {
  zoneType: MarketBannerZoneType;
  selectedRowKeys: Array<string>;
  selectedRows: Array<BmsBannerBossPageDTO>;
  canEnableBanner: boolean;
  canDisableBanner: boolean;
  canDeleteBanner: boolean;
  reload: () => Promise<void>;
  setSelectedRows: Dispatch<React.SetStateAction<Array<BmsBannerBossPageDTO>>>;
  setExtraSearchParams: Dispatch<React.SetStateAction<CommonRecord>>;
  mutateBannerBossEnable: (
    data: BmsBannerBossEnableParams,
  ) => Promise<NetQueryDataType<BatchOperationResultVO>>;
  mutateBannerBossDelete: (
    data: BmsBannerBossDeleteParams,
  ) => Promise<NetQueryDataType<boolean>>;
  mutateBannerCountEnable: (data: {
    type: MarketBannerZoneType;
  }) => Promise<NetQueryDataType<number>>;
  mutateBannerAddOrUpdate: (
    data: BmsBannerBossAddOrUpdateParams,
  ) => Promise<NetQueryDataType<boolean>>;
};

/**
 * @description 列表查询项
 * @author anye
 * @date 2024-12-17
 */
export const ConditionalQuery = (props: Props) => {
  const {
    zoneType,
    selectedRowKeys,
    selectedRows,
    canEnableBanner,
    canDisableBanner,
    canDeleteBanner,
    reload,
    setSelectedRows,
    setExtraSearchParams,
    mutateBannerBossDelete,
    mutateBannerBossEnable,
    mutateBannerCountEnable,
    mutateBannerAddOrUpdate,
  } = props;

  const [form] = Form.useForm<CommonRecord>();
  const { hasAuth: canAddBanner } = useAuthProps({
    authId: zoneType === MarketBannerZoneType['广告'] ? '845' : '852',
  });
  const showBatchButton =
    canEnableBanner || canDisableBanner || canDeleteBanner;

  return (
    <div>
      <Form
        className="bg-white"
        form={form}
        enableUnsavedWarning={false}
        labelWidth={78}
      >
        <QueryForm
          list={bannerZoneSearchColumns}
          isTableFullScreen
          proportion={4}
          onQuery={() => {
            const values = form.getFieldsValue();
            setExtraSearchParams({ ...values, timeStamp: String(Date.now()) });
            setSelectedRows([]);
          }}
          onReset={() => {
            form.resetFields();
            setExtraSearchParams({});
            setSelectedRows([]);
          }}
        />
      </Form>

      <Space className="mt-xs w-full bg-white px-sm py-xs">
        {canAddBanner ? (
          <AddModal
            zoneType={zoneType}
            reload={reload}
            mutateBannerAddOrUpdate={mutateBannerAddOrUpdate}
            mutateBannerCountEnable={mutateBannerCountEnable}
          />
        ) : null}

        {showBatchButton ? (
          <BatchDropdown
            selectedRowKeys={selectedRowKeys}
            enableProps={
              canEnableBanner
                ? {
                    batchResult: true,
                    content: enableBannerContent,
                    tableId: '1733993678',
                    onConfirm: () => {
                      const disabledIds = selectedRows
                        .filter((r) => !r.enable)
                        .map((r) => r.id);

                      return mutateBannerBossEnable({
                        type: zoneType,
                        ids: disabledIds,
                        enable: true,
                      });
                    },
                  }
                : undefined
            }
            disableProps={
              canDisableBanner
                ? {
                    batchResult: true,
                    content: disableBannerContent,
                    tableId: '1733993691',
                    onConfirm: () => {
                      return mutateBannerBossEnable({
                        type: zoneType,
                        ids: selectedRowKeys,
                        enable: false,
                      });
                    },
                  }
                : undefined
            }
            deleteProps={
              canDeleteBanner
                ? {
                    batchResult: false,
                    content: deleteBannerContent,
                    onConfirm: () => {
                      return mutateBannerBossDelete({
                        ids: selectedRowKeys,
                      });
                    },
                  }
                : undefined
            }
            reload={reload}
          />
        ) : null}
      </Space>
    </div>
  );
};
