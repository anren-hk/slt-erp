import React, { useMemo, useState } from 'react';
import {
  Modal,
  Typography,
  Radio,
  Checkbox,
  Space,
  msgInfo,
  msgWarn,
  msgSuccess,
} from '@slt/base-ui';
import { type BizTableRef } from '@slt/biz-ui';
import { basicGoodsBatchChangeAutoCalc } from '@slt/services';
import {
  GoodsInfoSyncConfigType,
  FieldCustomBusinessType,
  FieldCustomFieldType,
} from '@slt/utils';
import { useMutation } from '@slt/net-query';
import { type CommonRecord } from '@slt/base-utils';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useFieldCustom } from '@/components/biz';

type Props = {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  activeKey: string;
};
enum SelectOrQueryMode {
  按查询 = 1,
  按选中 = 2,
}

// 字段定义
enum FieldKey {
  Pricing = 1,
  FixedCost = 2,
  Weight = 3,
  StandardPrice = 4,
  field09 = 5,
  field10 = 6,
  field11 = 7,
}

export const BatchSwitchAutoCalcModal = (props: Props) => {
  const { tableRef, activeKey } = props;
  const [open, setOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [fetchingIds, setFetchingIds] = useState(false);

  // 1: 符合条件(全部), 2: 勾选
  const [scope, setScope] = useState<SelectOrQueryMode>(
    SelectOrQueryMode.按查询,
  );
  const [selectedFields, setSelectedFields] = useState<FieldKey[]>([]);

  const isOwnCombination = activeKey === 'ownCombination';

  const { customerFieldData: customColumns } = useFieldCustom(
    FieldCustomBusinessType.商品,
    false,
  );

  const { mutate: batchSyncConfig } = useMutation(
    basicGoodsBatchChangeAutoCalc,
  );

  // 获取勾选行数量
  const selectedRows = tableRef.current?.getSelectedRows()?.selectedRows || [];
  const selectedCount = selectedRows.length;

  // 获取总数量
  const totalCount = tableRef.current?.getPageInfo()?.total || 0;

  // 可选字段列表
  const fieldOptions = useMemo(() => {
    const list = [
      { label: '定价', value: FieldKey.Pricing },
      ...(isOwnCombination
        ? [{ label: '固定成本价', value: FieldKey.FixedCost }]
        : []),
      { label: '重量', value: FieldKey.Weight },
      { label: '标准售价', value: FieldKey.StandardPrice },
    ];

    if (customColumns && customColumns.length > 0) {
      customColumns
        .filter((el) => el?.fieldType === FieldCustomFieldType.数值)
        ?.forEach((col) => {
          if (typeof col.fieldCode === 'string') {
            if (isOwnCombination) {
              list.push({
                label: col.displayName,
                value: FieldKey[col.fieldCode as keyof typeof FieldKey],
              });
            }
          }
        });
    }

    return list;
  }, [isOwnCombination, customColumns]);

  const handleOpen = () => {
    setOpen(true);
    setSelectedFields([]);
    if (selectedRows?.length) {
      setScope(SelectOrQueryMode.按选中);
    } else {
      setScope(SelectOrQueryMode.按查询);
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleOk = async () => {
    if (selectedFields.length === 0) {
      msgInfo('请至少勾选一个字段');
      return;
    }

    if (scope === SelectOrQueryMode.按选中 && selectedCount === 0) {
      msgWarn('请勾选组合品');
      return;
    }

    let goodsIdList: string[] = [];
    let queryParams;
    try {
      if (scope === SelectOrQueryMode.按选中) {
        // 勾选
        goodsIdList = (selectedRows as Array<{ id: string }>)?.map(
          (item) => item.id,
        );

        if (goodsIdList.length === 0) {
          msgWarn('未找到符合条件的数据');
          return;
        }
      } else {
        queryParams = tableRef?.current?.getRequestParams();
      }

      setConfirmLoading(true);

      const params: any = {
        spuIdList: goodsIdList,
        type: GoodsInfoSyncConfigType.商品,
        queryJson: JSON.stringify(queryParams),
        fieldList: selectedFields,
      };

      const response = await batchSyncConfig(params);
      if (response.success) {
        msgSuccess('批量切换为自动计算成功');
        tableRef?.current?.reload();
        setSelectedFields([]);
        handleClose();
      }
    } finally {
      setConfirmLoading(false);
      setFetchingIds(false);
    }
  };

  const handleSelectAll = (e: any) => {
    if (e.target.checked) {
      setSelectedFields(fieldOptions.map((o) => o.value));
    } else {
      setSelectedFields([]);
    }
  };

  const isAllSelected =
    fieldOptions.length > 0 && selectedFields.length === fieldOptions.length;
  const isIndeterminate =
    selectedFields.length > 0 && selectedFields.length < fieldOptions.length;

  return (
    <>
      <Typography.Text onClick={handleOpen}>批量切换为自动计算</Typography.Text>
      <Modal
        title="批量切换为自动计算"
        type="edit"
        size="xl"
        open={open}
        onCancel={handleClose}
        onOk={handleOk}
        confirmLoading={confirmLoading || fetchingIds}
      >
        <Space direction="vertical" size="large" className="w-full">
          {/* 说明 */}
          <div className="bg-blue-50 p-3 text-gray-600 rounded">
            说明：支持将组合品的以下字段切换为取明细商品对应字段自动计算
          </div>

          {/* 数据范围 */}
          <Space align="start">
            <span className="text-gray-500 inline-block w-[80px]">
              数据范围
            </span>
            <Radio.Group
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            >
              <Space direction="horizontal" size="large">
                <Radio value={1}>{`符合条件的组合品 (${totalCount})`}</Radio>
                <Radio value={2} disabled={selectedCount === 0}>
                  {`勾选的组合品 (${selectedCount})`}
                </Radio>
              </Space>
            </Radio.Group>
          </Space>

          {/* 字段选择 */}
          <Space align="start">
            <span className="text-gray-500 inline-block w-[80px]">
              字段选择
            </span>
            <Space direction="vertical" size="middle">
              <Checkbox
                indeterminate={isIndeterminate}
                onChange={handleSelectAll}
                checked={isAllSelected}
              >
                全选
              </Checkbox>
              <Checkbox.Group
                value={selectedFields}
                onChange={(vals) => setSelectedFields(vals)}
              >
                <div className="gap-4 grid grid-cols-4">
                  {fieldOptions.map((option) => (
                    <Checkbox key={option.value} value={option.value}>
                      {option.label}
                    </Checkbox>
                  ))}
                </div>
              </Checkbox.Group>
            </Space>
          </Space>
        </Space>
      </Modal>
    </>
  );
};
