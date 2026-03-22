import {
  Button,
  Form,
  Input,
  message,
  Modal,
  Space,
  Splitter,
  Table,
  Typography,
} from '@slt/base-ui';
import { getValidatedValue } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  stockInventoryOpeningDetail,
  stockInventoryOpeningUpdate,
  type InventoryOpeningDetailSkuVO,
  type InventoryOpeningDetailVO,
  type InventoryOpeningVO,
  type StockInventoryOpeningUpdateParams,
} from '@slt/services';
import { isNil } from 'lodash-es';
import {
  Fragment,
  useCallback,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { twMerge } from 'tailwind-merge';
import {
  detailModalSkuListName,
  inventoryDetailTableRowKey,
} from '../constants';
import styles from '../styles.module.less';
import type { InventoryDetailFormData } from '../types';
import { getInventorySkuTableColumns, warehouseTableColumns } from './columns';
import { showUpdateResult } from './showUpdateResult';
import {
  CheckBeforeOperateModal,
  type CheckBeforeOperateModalRef,
} from '../checkBeforeOperateModal/CheckBeforeOperateModal';

type Props = {
  record: InventoryOpeningVO;
  /** 初始化时是否可编辑 */
  initialEditing: boolean;
  trigger: (onClick: () => void) => ReactElement;
  reload?: () => void;
};

/**
 * @description 修改期初库存 / 明细
 * @author anye
 * @date 2025-01-07
 */
export const InventoryDetailModal = (props: Props) => {
  const { record, initialEditing, trigger, reload: reloadPage } = props;
  const { goodsSkuId, goodsSpuId, goodsSpuName, goodsSpuNo, warehouseId } =
    record;

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>();
  const [selectedSkuId, setSelectedSkuId] = useState<string>();
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [warehouseData, setWarehouseData] = useState<
    Array<InventoryOpeningDetailVO>
  >([]);

  const checkModalRef = useRef<CheckBeforeOperateModalRef>(null);
  const [form] = Form.useForm<InventoryDetailFormData>();

  const { mutate: mutateOpeningDetail, isMutating: warehouseListLoading } =
    useMutation(stockInventoryOpeningDetail);

  const { mutate: mutateUpdateDetail } = useMutation(
    stockInventoryOpeningUpdate,
  );

  const reloadData = useCallback(async () => {
    if (!goodsSpuId) {
      message.error('参数错误');
      return;
    }

    const { data } = await mutateOpeningDetail({ id: goodsSpuId });

    const mappedData: Array<InventoryOpeningDetailVO> | undefined = data?.map(
      (warehouse) => ({
        ...warehouse,
        detailSkuList: warehouse.detailSkuList?.map((sku) => ({
          ...sku,
          number: Number(sku.number || 0),
          cost: Number(sku.cost || 0),
        })),
      }),
    );

    setWarehouseData(mappedData ?? []);

    return mappedData;
  }, [goodsSpuId, mutateOpeningDetail]);

  const changeSelectedWarehouse = useCallback(
    (p: {
      data: Array<InventoryOpeningDetailVO> | undefined;
      id: string | undefined;
      skuId?: string;
    }) => {
      const { data, id, skuId } = p;

      setSelectedWarehouseId(id);

      const selectedWarehouse = data?.find((r) => r.warehouseId === id);
      const selectedSku = selectedWarehouse?.detailSkuList?.find(
        (sku) => sku.goodsSkuId === skuId,
      );
      if (!isNil(selectedSku)) {
        setSelectedSkuId(selectedSku.goodsSkuId);
      } else {
        setSelectedSkuId(selectedWarehouse?.detailSkuList?.at(0)?.goodsSkuId);
      }

      form.setFieldsValue({
        detailSkuList: selectedWarehouse?.detailSkuList,
      });
    },
    [form],
  );

  const showModal = useCallback(async () => {
    if (!goodsSpuId) {
      return;
    }

    setIsEditing(initialEditing);

    const data = await reloadData();
    const firstWarehouseId = data?.at(0)?.warehouseId;

    changeSelectedWarehouse({
      data,
      id: warehouseId ? warehouseId : firstWarehouseId,
      skuId: goodsSkuId,
    });

    form.setFieldsValue({
      goodsInfo: `${getValidatedValue(goodsSpuName)} / ${getValidatedValue(goodsSpuNo)}`,
    });

    setModalOpen(true);
  }, [
    changeSelectedWarehouse,
    form,
    goodsSkuId,
    goodsSpuId,
    goodsSpuName,
    goodsSpuNo,
    initialEditing,
    reloadData,
    warehouseId,
  ]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setSelectedWarehouseId(undefined);
    setSelectedSkuId(undefined);
    setWarehouseData([]);
    form.resetFields();
  }, [form]);

  const onFormValuesChange = useCallback(
    (values: InventoryDetailFormData) => {
      const { [detailModalSkuListName]: detailSkuList } = values;
      setWarehouseData((prev) => {
        return prev.map((warehouse) => {
          if (warehouse.warehouseId === selectedWarehouseId) {
            return {
              ...warehouse,
              detailSkuList,
              numberInWarehouse: detailSkuList?.reduce(
                (acc, cur) => acc + Number(cur.number || 0),
                0,
              ),
            };
          }
          return warehouse;
        });
      });
    },
    [selectedWarehouseId],
  );

  const onSubmit = useCallback(async () => {
    const params = warehouseData
      .flatMap((warehouse) => {
        return warehouse.detailSkuList?.map((sku) => {
          const { number, cost, ...rest } = sku;
          return {
            ...rest,
            number: number || 0,
            cost: cost || 0,
            warehouseId: warehouse.warehouseId,
          } as StockInventoryOpeningUpdateParams;
        });
      })
      .filter((r) => !isNil(r));

    setConfirmLoading(true);
    const { success, data } = await mutateUpdateDetail(params);
    setConfirmLoading(false);

    if (success) {
      if (data?.length) {
        showUpdateResult({
          data,
          onOk: () => {
            reloadPage?.();
            closeModal();
          },
        });
      } else {
        message.success('保存成功');
      }

      reloadPage?.();
      closeModal();
    }
  }, [closeModal, mutateUpdateDetail, reloadPage, warehouseData]);

  const handleOk = useCallback(async () => {
    if (isEditing) {
      // 修改期初
      const checkResult = await checkModalRef.current?.handleCheck();
      if (checkResult) {
        onSubmit();
      } else {
        closeModal();
      }
    } else {
      setIsEditing(true);
    }
  }, [isEditing, onSubmit, closeModal]);

  return (
    <Fragment>
      {trigger(showModal)}

      <Modal
        title={isEditing ? '修改期初库存' : '期初明细'}
        open={modalOpen}
        type={isEditing ? 'edit' : 'view'}
        loading={warehouseListLoading}
        destroyOnClose
        size="xl"
        okText={isEditing ? '保存' : '修改'}
        cancelText={isEditing ? '取消' : '关闭'}
        onCancel={closeModal}
        footer={() => {
          return (
            <Space>
              <Button onClick={closeModal}>
                {isEditing ? '取消' : '关闭'}
              </Button>
              <Button
                authId={isEditing ? undefined : '958'}
                loading={confirmLoading}
                type="primary"
                onClick={handleOk}
              >
                {isEditing ? '保存' : '修改'}
              </Button>
            </Space>
          );
        }}
      >
        <Form
          form={form}
          enableUnsavedWarning={false}
          onValuesChange={(_, values) => {
            onFormValuesChange(values);
          }}
        >
          <Form.Item className="mb-0" label="商品" name="goodsInfo">
            <Input disabled placeholder="商品名称 / 商品编码" />
          </Form.Item>

          <div className="my-sm">
            <Typography.Text className="text-warning">
              提示：选择仓库，填写该仓库下该商品规格的库存和成本
            </Typography.Text>
          </div>

          <Splitter>
            <Splitter.Panel defaultSize="30%" min="20%">
              <Table
                className={twMerge(styles.editModalTable, 'mr-sm')}
                id="1736221460"
                columns={warehouseTableColumns}
                dataSource={warehouseData}
                resizableHeader={false}
                pagination={false}
                scroll={{ y: '400px' }}
                rowKey="warehouseId"
                rowSelection={{
                  type: 'radio',
                  selectedRowKeys: selectedWarehouseId
                    ? [selectedWarehouseId]
                    : [],
                }}
                onRow={(item) => ({
                  onClick: () => {
                    changeSelectedWarehouse({
                      data: warehouseData,
                      id: item.warehouseId,
                    });
                  },
                })}
              />
            </Splitter.Panel>

            <Splitter.Panel min="40%">
              <Form.List name={detailModalSkuListName}>
                {(fields) => {
                  const dataSource = fields.map((field) => {
                    const sku = form.getFieldValue([
                      detailModalSkuListName,
                      field.name,
                    ]) as InventoryOpeningDetailSkuVO | undefined;
                    return { ...sku, ...field };
                  });
                  const selectedSkuIndex = dataSource.findIndex(
                    (r) => r.goodsSkuId === selectedSkuId,
                  );

                  return (
                    <Table
                      className={twMerge(styles.editModalTable, 'ml-sm')}
                      id="1736221464"
                      columns={getInventorySkuTableColumns({
                        isEditing,
                        selectedSkuIndex:
                          selectedSkuIndex >= 0 ? selectedSkuIndex : undefined,
                      })}
                      dataSource={dataSource}
                      resizableHeader={false}
                      pagination={false}
                      scroll={{ y: '400px' }}
                      rowKey={inventoryDetailTableRowKey}
                      rowSelection={{
                        type: 'radio',
                        selectedRowKeys: selectedSkuId ? [selectedSkuId] : [],
                      }}
                      onRow={(field) => ({
                        onClick: () => {
                          setSelectedSkuId(field[inventoryDetailTableRowKey]);
                        },
                      })}
                    />
                  );
                }}
              </Form.List>
            </Splitter.Panel>
          </Splitter>
        </Form>
      </Modal>

      <CheckBeforeOperateModal
        errorTitle="不允许修改期初，原因如下"
        ref={checkModalRef}
      />
    </Fragment>
  );
};
