import {
  Checkbox,
  Condition,
  EditableTable,
  Flex,
  Form,
  LinkButton,
  msgInfo,
  type CheckboxChangeEvent,
  type EditableTableRef,
  type IOption,
} from '@slt/base-ui';
import {
  basicFinanceContrastFindContrastRecordV2,
  type ContrastQuery,
  type ContrastRecordRespVO,
  type ExpenseAndOtherIncomeBillDetailListParams,
} from '@slt/services';
import {
  BillTypeEnum,
  defaultEmptySelectMessage,
  getDateTimeRangesMap,
  isNilOrEmptyString,
} from '@slt/utils';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type RefObject,
} from 'react';
import { useEditColumns } from './useEditColumns';
import type { BaseBillOperationType } from '../BaseBillDetail.types';
import { AddBillDetailModal } from '../../addBillDetailModal/AddBillDetailModal';
import { useAddBillColumns } from './useAddBillColumns';
import { MAX_BILL_SELECT } from './constants';
import { retainNumberTwoDecimal } from '@slt/base-utils';

type Props = {
  type: BaseBillOperationType;
  value?: ContrastRecordRespVO[];
  editableTableRef?: RefObject<EditableTableRef>;
  onChange?: (value: ContrastRecordRespVO[]) => void;
  detailList?: ExpenseAndOtherIncomeBillDetailListParams[];
  shopId?: IOption;
};

export const BillDetailEditTable = (props: Props) => {
  const {
    type,
    value,
    editableTableRef,
    onChange,
    detailList = [],
    shopId,
  } = props;

  const isView = type === 'view';

  // 添加单据弹窗的form
  const [form] = Form.useForm<ContrastQuery>();
  const [selectedRows, setSelectedRows] = useState<ContrastRecordRespVO[]>([]);
  const [showAllDataSource, setShowAllDataSource] = useState(true);
  const [hideRowKeys, setHideRowKeys] = useState<string[]>([]);

  const apportionAmountTotal = useMemo(() => {
    const total =
      value?.reduce((total, item) => {
        return total + Number(item?.apportionAmount ?? 0);
      }, 0) ?? 0;

    return retainNumberTwoDecimal(total).toFixed(2);
  }, [value]);

  const dataSource = useMemo(() => {
    if (!value?.length) {
      return [];
    }

    return value.filter((r) =>
      hideRowKeys.length ? !hideRowKeys.includes(r?.billId ?? '') : true,
    );
  }, [hideRowKeys, value]);

  useEffect(() => {
    if (shopId) {
      form.setFieldValue('shopIds', [shopId.value]);
    } else {
      form.setFieldValue('shopIds', []);
    }
  }, [shopId, form]);

  const { billColumns } = useEditColumns({
    isView,
    detailList,
    editTableValue: value,
    editTableOnChange: onChange,
  });
  const { addBillSearchColumns, addBillColumns } = useAddBillColumns({
    shopId,
  });

  const resetHideRowKeys = useCallback(() => {
    // 分摊明细添加、删除后，需要展示所有行(取消选中[只展示分摊金额为空的数据]checkbox)
    setShowAllDataSource(true);
    setHideRowKeys([]);
  }, []);

  const handleAddRow = useCallback(
    (modalSelectedRows: ContrastRecordRespVO[] = []) => {
      const selectedValues = [...(value ?? []), ...modalSelectedRows];
      const newValues = selectedValues.map((item) => {
        const { receivableAmount, ...restItem } = item;
        // 去除负号
        const newReceivableAmount = String(receivableAmount).replace(/-/g, '');
        return {
          ...restItem,
          receivableAmount: newReceivableAmount,
        };
      });
      onChange?.(newValues);
      resetHideRowKeys();
    },
    [value, onChange, resetHideRowKeys],
  );

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((row) => row?.billId);
  }, [selectedRows]);

  const handleDeleteRow = useCallback(() => {
    if (selectedRowKeys.length === 0) {
      msgInfo(defaultEmptySelectMessage);
    } else {
      onChange?.(
        value?.filter((row) => !selectedRowKeys.includes(row.billId)) ?? [],
      );
      setSelectedRows([]);
      resetHideRowKeys();
    }
  }, [onChange, value, selectedRowKeys, resetHideRowKeys]);

  const handleSave = useCallback(
    (record?: ContrastRecordRespVO, dataSource?: ContrastRecordRespVO[]) => {
      if (!dataSource?.length) {
        onChange?.([]);
        return;
      }

      const newListKeys = dataSource.map((item) => item?.billId ?? '');
      const newDataSource =
        value?.map((r) => {
          const currentIdx = newListKeys.indexOf(r?.billId ?? '');
          return currentIdx > -1 ? dataSource[currentIdx] : r;
        }) ?? [];

      onChange?.(newDataSource);
    },
    [onChange, value],
  );

  /** 勾选/取消 只展示分摊金额为空的数据 */
  const handleCheckboxChange = useCallback(
    (e: CheckboxChangeEvent) => {
      const checked = e.target.checked;
      const newHideRowKeys =
        value?.reduce((total: string[], r) => {
          const { apportionAmount, billId } = r;
          if (billId && checked && !isNilOrEmptyString(apportionAmount)) {
            total.push(billId);
          }
          return total;
        }, []) ?? [];

      setHideRowKeys(newHideRowKeys);
      setShowAllDataSource(!checked);
      setSelectedRows([]);
    },
    [value],
  );

  useEffect(() => {
    if (!value?.length) {
      // 外部重置结算明细数据，重置隐藏行&勾选行
      setSelectedRows([]);
      setShowAllDataSource(true);
      resetHideRowKeys();
    }
  }, [value, resetHideRowKeys]);

  return (
    <Flex vertical className="w-full gap-xs pt-xxs">
      <Condition visible={!isView}>
        <Flex className="w-full gap-sm">
          <AddBillDetailModal
            tableId="1761706102956"
            request={basicFinanceContrastFindContrastRecordV2}
            columns={addBillColumns}
            onOk={handleAddRow}
            echoData={value}
            canSelectNum={MAX_BILL_SELECT}
            exceedTip={`分摊明细一次最多支持分摊${MAX_BILL_SELECT}张单据，超过部分会自动过滤，是否继续`}
            bizTableProps={{
              requestConfig: {
                api: basicFinanceContrastFindContrastRecordV2,
                extraParams: {
                  queryType: 1,
                  excludeOpening: 1,
                  amountType: 1,
                  querySourceType: 1,
                },
              },
              search: {
                form,
                searchColumns: addBillSearchColumns,
                initialValues: {
                  timeRange: getDateTimeRangesMap().last7Days,
                  startTime: getDateTimeRangesMap().last7Days[0].format(
                    'YYYY-MM-DD 00:00:00',
                  ),
                  endTime: getDateTimeRangesMap().last7Days[1].format(
                    'YYYY-MM-DD 23:59:59',
                  ),
                  shopIds: shopId?.value ? [shopId?.value] : undefined,
                },
              },
            }}
            rowKey="billId"
          />
          <LinkButton sceneType="delete" onClick={handleDeleteRow}>
            删除单据
          </LinkButton>
          <Flex flex={1} justify="flex-end">
            <Checkbox
              checked={!showAllDataSource}
              onChange={handleCheckboxChange}
            >
              只展示本次分摊金额为空的单据
            </Checkbox>
          </Flex>
        </Flex>
      </Condition>
      <EditableTable
        ref={editableTableRef}
        resizableHeader
        showIndex
        pagination={false}
        columns={billColumns}
        dataSource={dataSource}
        rowSelection={
          isView
            ? undefined
            : {
                type: 'checkbox',
                columnWidth: 42,
                selectedRowKeys,
                onChange: (_, selectedRows) => {
                  setSelectedRows(selectedRows);
                },
              }
        }
        summaryData={{
          apportionAmount: apportionAmountTotal,
        }}
        scroll={{ y: 200 }}
        rowKey="billId"
        handleSave={handleSave}
        id="apportionBillDetailEditTable"
        virtual
      />
    </Flex>
  );
};
