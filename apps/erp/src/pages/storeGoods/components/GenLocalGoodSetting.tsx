import React, {
  useState,
  useCallback,
  forwardRef,
  type RefObject,
  useRef,
  useImperativeHandle,
} from 'react';
import {
  Modal,
  Form,
  Radio,
  Flex,
  Button,
  msgSuccess,
  AntdTable,
} from '@slt/base-ui';
import type { TableColumnType, RadioChangeEvent, ModalRef } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { BizTableRef } from '@slt/biz-ui';
import {
  ShopGoodsLocalGoodsSettingDimensionEnum,
  basicGoodsChangeConfigSyncQueryConfigByType,
  basicGoodsChangeConfigSyncSaveUpdate,
  type GoodsChangeSyncConfigByTypeDTO,
} from '@slt/services';
import { GoodsInfoSyncConfigType } from '@slt/utils';

interface GoodsMapping {
  storeGoodsCode: string;
  storeGoodsName: string;
  storeSku: string;
  storeSkuName: string;
  localGoodsCode: string;
  localGoodsName: string;
  localSku: string;
  localSkuName: string;
}

interface GenLocalGoodSettingProps {
  onConfirm?: (data: {
    generationType: ShopGoodsLocalGoodsSettingDimensionEnum;
    [key: string]: unknown;
  }) => void;

  trigger: React.ReactNode;
  tableRef: RefObject<BizTableRef<any>>;
  syncConfigType?: GoodsInfoSyncConfigType;
}

export type GenLocalGoodSettingRef = {
  showModal: () => void;
};

/**
 * 店铺商品生成本地商品设置
 * 系统默认为【按店铺商品维度生成】，并且所有现有客户客户均处理为该方式
 */
export const GenLocalGoodSetting = forwardRef<
  GenLocalGoodSettingRef,
  GenLocalGoodSettingProps
>(
  (
    {
      trigger,
      onConfirm,
      tableRef,
      syncConfigType = GoodsInfoSyncConfigType.商品,
    },
    ref,
  ) => {
    const modalRef = useRef<ModalRef>(null);

    const [form] = Form.useForm<{
      generationType: ShopGoodsLocalGoodsSettingDimensionEnum;
    }>();
    const [sysGoodsConfigInfo, setSysGoodsConfigInfo] =
      useState<GoodsChangeSyncConfigByTypeDTO>();
    const [generationType, setGenerationType] =
      useState<ShopGoodsLocalGoodsSettingDimensionEnum>(
        ShopGoodsLocalGoodsSettingDimensionEnum.店铺商品,
      );
    const { mutate: getGoodsSysConfigInfo } = useMutation(
      basicGoodsChangeConfigSyncQueryConfigByType,
    );

    const { mutate: goodsChangeConfigSyncSaveUpdate, isMutating } = useMutation(
      basicGoodsChangeConfigSyncSaveUpdate,
    );

    useImperativeHandle(ref, () => ({
      showModal: () => modalRef?.current?.onOpen(),
    }));

    const getSysConfig = useCallback(async (): Promise<boolean> => {
      form?.resetFields();
      const res = await getGoodsSysConfigInfo(syncConfigType);

      if (res.data && res.success) {
        setSysGoodsConfigInfo(res.data);
        const generationType: ShopGoodsLocalGoodsSettingDimensionEnum =
          res.data.itemToLocalType ||
          ShopGoodsLocalGoodsSettingDimensionEnum.店铺商品;
        form?.setFieldsValue({ generationType: generationType });
        setGenerationType(generationType);
      }

      return true;
    }, [getGoodsSysConfigInfo, form]);

    // 按店铺商品维度生成的数据
    const goodsData: GoodsMapping[] = [
      {
        storeGoodsCode: '001',
        storeGoodsName: '商品A',
        storeSku: '001-1',
        storeSkuName: '规格1',
        localGoodsCode: '001',
        localGoodsName: '商品A',
        localSku: '001-1',
        localSkuName: '规格1',
      },
      {
        storeGoodsCode: '',
        storeGoodsName: '',
        storeSku: '001-2',
        storeSkuName: '规格2',
        localGoodsCode: '',
        localGoodsName: '',
        localSku: '001-2',
        localSkuName: '规格2',
      },
    ];

    // 按店铺规格维度生成的数据
    const skuData: GoodsMapping[] = [
      {
        storeGoodsCode: '001',
        storeGoodsName: '商品A',
        storeSku: '001-1',
        storeSkuName: '规格1',
        localGoodsCode: '001-1',
        localGoodsName: '规格1',
        localSku: '001-1',
        localSkuName: '规格1',
      },
      {
        storeGoodsCode: '',
        storeGoodsName: '',
        storeSku: '001-2',
        storeSkuName: '规格2',
        localGoodsCode: '001-2',
        localGoodsName: '规格2',
        localSku: '001-2',
        localSkuName: '规格2',
      },
    ];

    // 表格列配置
    const columns: TableColumnType<GoodsMapping>[] = [
      {
        key: 'storeGoodsCode',
        title: '店铺商品编码',
        dataIndex: 'storeGoodsCode',
        width: 120,
        render: (text: string, record: GoodsMapping, index: number) => {
          if (index === 0) {
            return {
              children: text,
              props: {
                rowSpan: 2,
              },
            };
          }
          return {
            children: text,
            props: {
              rowSpan: 0,
            },
          };
        },
      },
      {
        key: 'storeGoodsName',
        title: '店铺商品名称',
        dataIndex: 'storeGoodsName',
        width: 120,
        render: (text: string, record: GoodsMapping, index: number) => {
          if (index === 0) {
            return {
              children: text,
              props: {
                rowSpan: 2,
              },
            };
          }
          return {
            children: text,
            props: {
              rowSpan: 0,
            },
          };
        },
      },
      {
        key: 'storeSku',
        title: '店铺规格编码',
        dataIndex: 'storeSku',
        width: 120,
      },
      {
        key: 'storeSkuName',
        title: '店铺规格名称',
        dataIndex: 'storeSkuName',
        width: 120,
      },
      {
        key: 'localGoodsCode',
        title: '本地商品编码',
        dataIndex: 'localGoodsCode',
        width: 120,
        render: (text: string, record: GoodsMapping, index: number) => {
          if (
            generationType === ShopGoodsLocalGoodsSettingDimensionEnum.店铺商品
          ) {
            if (index === 0) {
              return {
                children: text,
                props: {
                  rowSpan: 2,
                },
              };
            }
            return {
              children: text,
              props: {
                rowSpan: 0,
              },
            };
          }
          return text;
        },
      },
      {
        key: 'localGoodsName',
        title: '本地商品名称',
        dataIndex: 'localGoodsName',
        width: 120,
        render: (text: string, record: GoodsMapping, index: number) => {
          if (
            generationType === ShopGoodsLocalGoodsSettingDimensionEnum.店铺商品
          ) {
            if (index === 0) {
              return {
                children: text,
                props: {
                  rowSpan: 2,
                },
              };
            }
            return {
              children: text,
              props: {
                rowSpan: 0,
              },
            };
          }
          return text;
        },
      },
      {
        key: 'localSku',
        title: '本地规格编码',
        dataIndex: 'localSku',
        width: 120,
      },
      {
        key: 'localSkuName',
        title: '本地规格名称',
        dataIndex: 'localSkuName',
        width: 120,
      },
    ];

    const handleGenerationTypeChange = useCallback((e: RadioChangeEvent) => {
      setGenerationType(e.target.value);
    }, []);

    const handleConfirm = useCallback(
      async (closeModal: () => void) => {
        const formData = form.getFieldsValue() || {};
        const res = await goodsChangeConfigSyncSaveUpdate({
          goodsSyncConfigRequest: {
            type: syncConfigType,
            id: sysGoodsConfigInfo.id,
            itemToLocalType: formData.generationType,
          },
        });
        if (res.success) {
          msgSuccess('店铺商品生成本地商品设置调整成功');
          closeModal();
          tableRef?.current?.reload();
          onConfirm?.(res);
        }
      },
      [
        form,
        goodsChangeConfigSyncSaveUpdate,
        syncConfigType,
        sysGoodsConfigInfo?.id,
        tableRef,
        onConfirm,
      ],
    );

    const currentData =
      generationType === ShopGoodsLocalGoodsSettingDimensionEnum.店铺商品
        ? goodsData
        : skuData;

    return (
      <Modal
        ref={modalRef}
        title="店铺商品生成本地商品设置"
        trigger={trigger}
        size="xl"
        type="edit"
        footer={(closeModal) => (
          <Flex justify="flex-end" gap={8}>
            <Button onClick={closeModal}>取消</Button>
            <Button
              type="primary"
              loading={isMutating}
              onClick={() => handleConfirm(closeModal)}
            >
              确定
            </Button>
          </Flex>
        )}
        onBeforeTrigger={() => {
          form?.resetFields();
          return getSysConfig();
        }}
      >
        <Flex vertical gap={8}>
          {/* 生成维度选择 */}
          <Form
            form={form}
            layout="horizontal"
            initialValues={{
              generationType: generationType,
            }}
            enableUnsavedWarning={false}
          >
            <Form.Item
              label="生成维度："
              name="generationType"
              className="mb-0"
            >
              <Radio.Group
                value={generationType}
                onChange={handleGenerationTypeChange}
              >
                <Radio value={ShopGoodsLocalGoodsSettingDimensionEnum.店铺商品}>
                  按店铺商品维度生成
                </Radio>
                <Radio value={ShopGoodsLocalGoodsSettingDimensionEnum.店铺规格}>
                  按店铺规格维度生成
                </Radio>
              </Radio.Group>
            </Form.Item>
          </Form>

          {/* 按店铺商品维度生成说明 */}
          {generationType ===
          ShopGoodsLocalGoodsSettingDimensionEnum.店铺商品 ? (
            <div className="space-y-3">
              <div className="pb-xs text-sm text-[##595959]">
                <span className="font-medium text-[#FAAD14]">
                  按店铺商品维度生成本地商品：
                </span>
                <span className="text-description">
                  如果店铺商品含多个规格，系统在生成本地商品时，会将多个规格的信息合并到一个本地商品，如下所示：
                </span>
              </div>

              <AntdTable
                id="goods-dimension-table"
                columns={columns}
                dataSource={currentData}
                pagination={false}
                size="small"
                rowKey={(record, index) => `goods-${index}`}
                bordered
              />
            </div>
          ) : null}

          {/* 按店铺规格维度生成说明 */}
          {generationType ===
          ShopGoodsLocalGoodsSettingDimensionEnum.店铺规格 ? (
            <div className="space-y-3">
              <div className="pb-xs text-sm">
                <span className="font-medium text-[#FAAD14]">
                  按店铺规格维度生成本地商品：
                </span>
                <span className="text-description">
                  如果店铺商品含多个规格，系统在生成本地商品时，会将每个规格的信息分成一个本地商品，生成的本地商品编码和规格编码均使用店铺规格编码，本地商品名称和规格名称均使用店铺规格名称，如下所示：
                </span>
              </div>
              <AntdTable
                id="sku-dimension-table"
                columns={columns}
                dataSource={currentData}
                pagination={false}
                size="small"
                rowKey={(record, index) => `sku-${index}`}
                bordered
              />
            </div>
          ) : null}
        </Flex>
      </Modal>
    );
  },
);

export default GenLocalGoodSetting;
