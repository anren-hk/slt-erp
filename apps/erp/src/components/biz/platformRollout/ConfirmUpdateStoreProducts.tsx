import {
  Flex,
  Form,
  GoodsImage,
  Modal,
  msgInfo,
  Tabs,
  Tag,
  Typography,
  msgSuccess,
} from '@slt/base-ui';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import {
  basicPlatformRolloutGoodsFixedDataUpdate,
  PlatformRolloutWayEnum,
} from '@slt/services';
import { useUpdateEffect } from 'ahooks';
import {
  forwardRef,
  Fragment,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePlatformRolloutModalContext } from './contexts';
import { DistributionTypeEnum, PlatformTypeEnum } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';
import PriceAndInventoryModal, {
  type InventoryAndPriceDataItem,
} from './rolloutSettings/PriceAndInventoryModal';
import { net } from '@slt/net';
import { convertToFixedSpuData } from './executeRollout/util';
import type { EditPriceSource, UpdateRolloutRecordedList } from './types';
import { isEmpty } from 'lodash-es';

export type ConfirmUpdateStoreProductsRef = {
  showModal: () => void;
  closeModal: () => void;
};

/**
 * 更新编辑价格源数据
 * @param prev 之前的价格源数据
 * @param platformType 平台类型
 * @param id 商品ID
 * @param dataList 价格数据列表
 * @returns 更新后的价格源数据
 */
export const updateEditPriceSource = (
  prev: EditPriceSource,
  platformType: number,
  id: string | number,
  dataList: InventoryAndPriceDataItem[],
) => {
  const newEditPriceSource = { ...prev };

  if (!platformType) {
    return prev;
  }
  // 检查是否有相同的平台key
  if (newEditPriceSource[platformType]) {
    // 检查是否有相同的id
    const existingIndex = newEditPriceSource[platformType].findIndex(
      (item: any) => item[id] !== undefined,
    );

    if (existingIndex !== -1) {
      // 如果有相同id，直接覆盖
      newEditPriceSource[platformType][existingIndex] = {
        [id]: dataList,
      };
    } else {
      // 如果没有相同id，添加新的
      newEditPriceSource[platformType].push({
        [id]: dataList,
      });
    }
  } else {
    // 如果没有相同的平台key，则添加新的key
    newEditPriceSource[platformType] = [
      {
        [id]: dataList,
      },
    ];
  }

  return newEditPriceSource;
};

type UpdateRolloutSettingsModalRef = {
  showModal: () => void;
  closeModal: () => void;
};

interface ConfirmUpdateStoreProductsProps {
  rolloutWay: PlatformRolloutWayEnum;
  targetIds: string[];
  updateRolloutSettingsModalRef: React.RefObject<UpdateRolloutSettingsModalRef>;
}

enum UpdateRolloutConfirmTab {
  '可更新店铺商品' = '1',
  '不可更新店铺商品' = '2',
}

const ConfirmUpdateStoreProducts = forwardRef<
  UpdateRolloutSettingsModalRef,
  ConfirmUpdateStoreProductsProps
>((props, ref) => {
  const { rolloutWay, updateRolloutSettingsModalRef } = props;
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [dataSource, setDataSource] = useState<UpdateRolloutRecordedList[]>([]);
  const [originalDataSource, setOriginalDataSource] = useState<
    UpdateRolloutRecordedList[]
  >([]);
  const [activeTabKey, setActiveTabKey] = useState<UpdateRolloutConfirmTab>(
    UpdateRolloutConfirmTab.可更新店铺商品,
  );
  const [form] = Form.useForm<CommonRecord>();
  const {
    setConfirmUpdateProduct,
    updateRolloutRecordedList,
    supportedPlatforms,
    setEditPriceSource,
    setUpdateRolloutRecordedList,
  } = usePlatformRolloutModalContext();

  const updateDataLength = useRef(0);
  const noUpdateDataLength = useRef(0);
  const [shopOptions, setShopOptions] = useState<
    { label?: string; value?: string }[]
  >([]);

  const [platformOptions, setPlatformOptions] = useState<
    { label?: string; value?: number }[]
  >([]);

  const setSuccessDataList = useCallback(
    (id: string | number) => {
      setUpdateRolloutRecordedList((prev) => {
        const newUpdateRolloutRecordedList = [...prev];
        const noUpdateData = newUpdateRolloutRecordedList.filter(
          (item) =>
            item.reason === '商品铺货售价不在供应商控价范围内' &&
            (PlatformRolloutWayEnum['分销商品管理']
              ? item.actualGoodsSpuId
              : item.platformDistributionId) === id,
        );
        const recordIds = new Set(noUpdateData.map((item) => item.recordId));

        return newUpdateRolloutRecordedList.map((item) => {
          if (recordIds.has(item.recordId)) {
            const { reason, ...rest } = item;
            return rest;
          }

          return item;
        });
      });
    },
    [setUpdateRolloutRecordedList],
  );

  const priceAndInventoryModalSubmit = useCallback(
    (
      dataList: InventoryAndPriceDataItem[],
      id: string | number,
      platformType: number,
      platformDistributionId: string,
    ) => {
      const fixedSpuDatas = convertToFixedSpuData(dataList);
      return new Promise<void>((resolve, reject) => {
        if (rolloutWay !== PlatformRolloutWayEnum.通用铺货资料) {
          setSuccessDataList(id);

          //根据平台以及商品id临时存储数据
          setEditPriceSource((prev) => {
            return updateEditPriceSource(
              prev,
              platformType,
              platformDistributionId,
              dataList,
            );
          });
          resolve();
          return;
        }

        net
          .fetch(
            basicPlatformRolloutGoodsFixedDataUpdate({
              platformDistributionSpuIds: [id],
              platformType: Number(platformType),
              fixedSpuDatas,
            }),
          )
          .then((res) => {
            const { data, success, message } = res;
            if (!data && !success) {
              reject(new Error(`${message}`));
              return;
            }

            setSuccessDataList(id);
            msgSuccess('修改成功');

            resolve();
          })
          .catch((error) => {
            reject(new Error(`${error}`));
          });
      });
    },
    [rolloutWay, setEditPriceSource, setSuccessDataList],
  );

  const columns = useMemo(() => {
    return [
      {
        title: '主图',
        key: 'url',
        render: (img?: string) => {
          if (!img) {
            return null;
          }

          return <GoodsImage src={img} size="small" />;
        },
      },
      {
        title: '商品编码',
        key: 'showCode',
        render: (
          text: string,
          record: { distributionType: DistributionTypeEnum },
        ) => {
          if (!text) {
            return null;
          }

          return (
            <Flex flex={1} title={text} align="center">
              {record.distributionType === DistributionTypeEnum.Distribution ? (
                <Tag color="blue">分销</Tag>
              ) : null}
              <Typography.Text className="line-clamp-1 w-0 flex-1" ellipsis>
                {text}
              </Typography.Text>
            </Flex>
          );
        },
      },
      {
        title: '商品名称',
        key: 'showName',
      },
      {
        title: '平台',
        key: 'platformType',
        render: (text: number) => {
          const url = supportedPlatforms?.find(
            (item) => Number(item.key) === text,
          )?.extra;
          return (
            <Flex gap={8} align="center">
              <GoodsImage src={url || ''} size="small" preview={false} />
              <Typography.Text>
                {PlatformTypeEnum[text] === '视频号小店'
                  ? '微信小店'
                  : PlatformTypeEnum[text]}
              </Typography.Text>
            </Flex>
          );
        },
      },
      {
        title: '店铺名称',
        key: 'shopName',
      },
      {
        title: '店铺商品ID',
        key: 'platformSpuId',
      },
      {
        title: '店铺商品编码',
        key: 'platformSpuCode',
      },
      {
        title: '店铺商品名称',
        key: 'platformSpuName',
      },
      {
        title: '操作人',
        key: 'optUserName',
      },
      {
        title: '铺货时间',
        key: 'optTime',
      },
      {
        title: '无法铺货原因',
        key: 'reason',
        width: 'action',
        hidden: activeTabKey === UpdateRolloutConfirmTab.可更新店铺商品,
      },
      {
        title: '操作',
        key: 'action',
        width: 'action',
        hidden: activeTabKey === UpdateRolloutConfirmTab.可更新店铺商品,
        fixed: 'right',
        render: (_, record: CommonRecord) => {
          const { reason, platformType } = record;
          const platformDistributionId =
            record.platformDistributionId as string;
          const actualGoodsSpuId = record.actualGoodsSpuId as string;
          const id =
            rolloutWay === PlatformRolloutWayEnum['分销商品管理']
              ? actualGoodsSpuId
              : platformDistributionId;
          switch (reason) {
            case '商品铺货售价不在供应商控价范围内':
              return (
                <PriceAndInventoryModal
                  rolloutWay={rolloutWay}
                  targetIds={[id]}
                  okText={
                    rolloutWay === PlatformRolloutWayEnum['通用铺货资料']
                      ? '更新所选店铺商品'
                      : '确定'
                  }
                  platformType={Number(platformType)}
                  onSubmit={(dataList: InventoryAndPriceDataItem[]) =>
                    priceAndInventoryModalSubmit(
                      dataList,
                      id,
                      platformType,
                      platformDistributionId,
                    )
                  }
                >
                  {(onClick) => {
                    return (
                      <Typography.Link onClick={onClick}>
                        修改价格
                      </Typography.Link>
                    );
                  }}
                </PriceAndInventoryModal>
              );
          }
        },
      },
    ];
  }, [activeTabKey, rolloutWay, supportedPlatforms]);

  const generateUniqueShopOptions = useCallback(
    (data: UpdateRolloutRecordedList[]) => {
      return Array.from(
        new Map(
          data?.map((item) => [
            item.shopId,
            {
              label: item.shopName,
              value: item.shopId,
            },
          ]),
        ).values(),
      );
    },
    [],
  );

  const generateUniquePlatformOptions = useCallback(
    (data: UpdateRolloutRecordedList[]) => {
      return Array.from(
        new Map(
          data?.map((item) => [
            item.platformType,
            {
              label: PlatformTypeEnum[item.platformType],
              value: item.platformType,
            },
          ]),
        ).values(),
      );
    },
    [],
  );

  // 按平台 platformType 分组排序
  const groupAndSortByPlatformType = useCallback(
    (data: UpdateRolloutRecordedList[]) => {
      const grouped = data.reduce(
        (acc: Record<number, UpdateRolloutRecordedList[]>, item) => {
          const key = item.platformType;
          if (!acc[key]) {
            acc[key] = [];
          }

          acc[key].push(item);
          return acc;
        },
        {},
      );

      const result: UpdateRolloutRecordedList[] = [];
      Object.keys(grouped)
        .sort((a, b) => Number(a) - Number(b))
        .forEach((key) => {
          result.push(...grouped[Number(key)]);
        });

      return result;
    },
    [],
  );

  useUpdateEffect(() => {
    if (updateRolloutRecordedList?.length) {
      const newDataSource = groupAndSortByPlatformType(
        updateRolloutRecordedList,
      );
      const supportedPlatform = supportedPlatforms?.map((item) =>
        Number(item.key),
      );

      const updatableData = newDataSource.filter(
        (item) =>
          !item.reason && supportedPlatform?.includes(item.platformType),
      );

      const nonUpdatableData = newDataSource.filter(
        (item) => item.reason && supportedPlatform?.includes(item.platformType),
      );
      updateDataLength.current = updatableData.length;
      noUpdateDataLength.current = nonUpdatableData.length;

      if (activeTabKey === UpdateRolloutConfirmTab.可更新店铺商品) {
        setDataSource(updatableData);
        setShopOptions(generateUniqueShopOptions(updatableData));
        setPlatformOptions(generateUniquePlatformOptions(updatableData));
        setOriginalDataSource(updatableData);
      } else {
        setDataSource(nonUpdatableData);
        setShopOptions(generateUniqueShopOptions(nonUpdatableData));
        setPlatformOptions(generateUniquePlatformOptions(nonUpdatableData));
        setOriginalDataSource(nonUpdatableData);
      }
    }
  }, [updateRolloutRecordedList, activeTabKey]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    // setUpdateRolloutRecordedList([]);
    form.resetFields();
  }, [form]);
  const showModal = useCallback(() => {
    setActiveTabKey(UpdateRolloutConfirmTab['可更新店铺商品']);

    setModalOpen(true);
  }, []);

  useImperativeHandle(ref, () => ({ showModal, closeModal }));

  const beforeTriggerQuery = useCallback(() => {
    const formValues = form.getFieldsValue();

    let filteredData = originalDataSource;

    if (!isEmpty(formValues.shopId)) {
      filteredData = filteredData.filter((item) =>
        formValues.shopId.includes(item.shopId),
      );
    }

    if (!isEmpty(formValues.platformType)) {
      filteredData = filteredData.filter((item) =>
        formValues.platformType.includes(item.platformType),
      );
    }

    setDataSource(filteredData);
  }, [form, originalDataSource]);

  const onOk = useCallback(() => {
    const selectedRows =
      tableRef.current?.getSelectedRows()?.selectedRows || [];
    if (!selectedRows.length) {
      msgInfo('请先勾选数据');
      return;
    }

    setConfirmUpdateProduct(() => {
      return selectedRows?.map((val) => {
        const extra = supportedPlatforms?.find(
          (item) => Number(item.key) === val.platformType,
        )?.extra;
        return {
          ...val,
          platformLogoUrl: extra,
        };
      });
    });

    updateRolloutSettingsModalRef.current?.showModal();
    closeModal();
  }, [
    setConfirmUpdateProduct,
    updateRolloutSettingsModalRef,
    closeModal,
    supportedPlatforms,
  ]);

  return (
    <Fragment>
      <Modal
        type="edit"
        title="确认更新的店铺商品"
        open={modalOpen}
        size="xxl"
        destroyOnClose
        onOk={onOk}
        okText="确定"
        onCancel={closeModal}
      >
        <Tabs
          items={[
            {
              label: `可更新店铺商品 (${updateDataLength.current})`,
              key: UpdateRolloutConfirmTab['可更新店铺商品'],
            },
            {
              label: `不可更新店铺商品 (${noUpdateDataLength.current})`,
              key: UpdateRolloutConfirmTab['不可更新店铺商品'],
            },
          ]}
          activeKey={activeTabKey}
          onChange={(key) => {
            setActiveTabKey(key);
            form.resetFields();
          }}
        />
        <BizTable
          showRowIndex={false}
          table={{
            tableRef,
            id: 'MallPromotionChannelsScreen',
            scroll: { y: 300 },
            columns,
            columnsSetting: false,
            rowSelection:
              activeTabKey === UpdateRolloutConfirmTab['可更新店铺商品']
                ? { type: 'checkbox' }
                : false,
            rowKey: 'recordId',

            dataSource,
            pagination: false,
          }}
          search={{
            form,
            beforeTriggerQuery,
            onReset: () => {
              form.resetFields();
              setDataSource(originalDataSource);
            },
            searchColumns: [
              {
                key: 'platformType',
                type: 'localSearchSelect',
                fieldProps: {
                  maxTagCount: 'responsive',
                  mode: 'multiple',
                  placeholder: '请选择',
                  fieldNames: {
                    label: 'label',
                    value: 'value',
                  },
                  options: platformOptions,
                },
                formItemProps: {
                  label: '选择平台',
                  name: 'platformType',
                },
              },
              {
                key: 'shopId',
                type: 'localSearchSelect',
                fieldProps: {
                  maxTagCount: 'responsive',
                  mode: 'multiple',
                  placeholder: '请选择',
                  fieldNames: {
                    label: 'label',
                    value: 'value',
                  },
                  options: shopOptions,
                },
                formItemProps: {
                  label: '选择店铺',
                  name: 'shopId',
                },
              },
            ],
            proportion: 3,
          }}
          requestConfig={false}
          toolbar={{
            left: [],
          }}
        />
      </Modal>
    </Fragment>
  );
});

export default ConfirmUpdateStoreProducts;
