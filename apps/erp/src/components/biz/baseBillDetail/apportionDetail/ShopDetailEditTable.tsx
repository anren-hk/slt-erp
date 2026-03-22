import {
  Checkbox,
  Condition,
  EditableTable,
  Flex,
  LinkButton,
  msgInfo,
  type CheckboxChangeEvent,
  type EditableTableRef,
  type IOption,
} from '@slt/base-ui';
import { defaultEmptySelectMessage, isNilOrEmptyString } from '@slt/utils';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type RefObject,
} from 'react';
import { useEditColumns } from './useEditColumns';
import type { ApportionTypeEnum } from '../BaseBillDetail.types';
import { type BaseBillOperationType } from '../BaseBillDetail.types';
import { AddShopDetailModal } from '../../addShopDetailModal/AddShopDetailModal';
import type { ShopListDTO } from '@/hooks/useShopList';
import type { ExpenseAndOtherIncomeBillDetailListParams } from '@slt/services';
import { retainNumberTwoDecimal } from '@slt/base-utils';

type Props = {
  type: BaseBillOperationType;
  value?: ShopListDTO[];
  editableTableRef?: RefObject<EditableTableRef>;
  onChange?: (value: ShopListDTO[]) => void;
  detailList?: ExpenseAndOtherIncomeBillDetailListParams[];
  shareType: ApportionTypeEnum;
  shopId?: IOption;
};

export const ShopDetailEditTable = (props: Props) => {
  const {
    type,
    value,
    editableTableRef,
    onChange,
    detailList = [],
    shareType,
    shopId,
  } = props;

  const isView = type === 'view';
  const showOperation = !isView && !shopId;

  const [selectedRows, setSelectedRows] = useState<ShopListDTO[]>([]);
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
      hideRowKeys.length ? !hideRowKeys.includes(r?.shopId ?? '') : true,
    );
  }, [hideRowKeys, value]);

  const { shopColumns } = useEditColumns({
    isShop: true,
    isView,
    detailList,
    editTableValue: value,
    editTableOnChange: onChange,
  });

  const resetHideRowKeys = useCallback(() => {
    // 分摊明细添加、删除后，需要展示所有行(取消选中[只展示分摊金额为空的数据]checkbox)
    setShowAllDataSource(true);
    setHideRowKeys([]);
  }, []);

  const handleAddRow = useCallback(
    (modalSelectedRows: ShopListDTO[] = []) => {
      const newValues = [...(value ?? []), ...modalSelectedRows];
      const formatValues = newValues.map((item) => {
        if (item?.shopId) {
          return item;
        }
        return {
          ...item,
          shopId: item.id,
        };
      });
      onChange?.(formatValues);
      resetHideRowKeys();
    },
    [value, onChange, resetHideRowKeys],
  );

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((row) => row?.shopId);
  }, [selectedRows]);

  const handleDeleteRow = useCallback(() => {
    if (selectedRowKeys.length === 0) {
      msgInfo(defaultEmptySelectMessage);
    } else {
      onChange?.(
        value?.filter((row) => !selectedRowKeys.includes(row?.shopId)) ?? [],
      );
      setSelectedRows([]);
      resetHideRowKeys();
    }
  }, [onChange, value, selectedRowKeys, resetHideRowKeys]);

  const handleSave = useCallback(
    (record?: ShopListDTO, dataSource?: ShopListDTO[]) => {
      if (!dataSource?.length) {
        onChange?.([]);
        return;
      }

      const newListKeys = dataSource.map((item) => item?.shopId ?? '');
      const newDataSource =
        value?.map((r) => {
          const currentIdx = newListKeys.indexOf(r?.shopId ?? '');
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
          const { apportionAmount, shopId } = r;
          if (shopId && checked && !isNilOrEmptyString(apportionAmount)) {
            total.push(shopId);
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
      <Condition visible={showOperation}>
        <Flex className="w-full gap-sm">
          <AddShopDetailModal
            echoData={value}
            onOk={handleAddRow}
            echoDataRowKey="shopId"
          />
          <LinkButton sceneType="delete" onClick={handleDeleteRow}>
            删除店铺
          </LinkButton>
          <Flex flex={1} justify="flex-end">
            <Checkbox
              checked={!showAllDataSource}
              onChange={handleCheckboxChange}
            >
              只展示本次结算金额为空的单据
            </Checkbox>
          </Flex>
        </Flex>
      </Condition>
      <EditableTable
        ref={editableTableRef}
        resizableHeader
        showIndex
        pagination={false}
        columns={shopColumns}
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
        rowKey="shopId"
        handleSave={handleSave}
        id="apportionShopDetailEditTable"
        virtual
      />
    </Flex>
  );
};
