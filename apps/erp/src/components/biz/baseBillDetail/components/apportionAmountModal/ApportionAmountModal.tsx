import type { ShopListDTO } from '@/hooks/useShopList';
import {
  Button,
  EditableTable,
  EllipsisOutlined,
  Flex,
  Modal,
  Typography,
  TypographyV2,
  type EditableTableColumnType,
} from '@slt/base-ui';
import { retainNumberTwoDecimal, type ValueType } from '@slt/base-utils';
import type {
  ContrastRecordRespVO,
  ExpenseAndOtherIncomeBillDetailListParams,
} from '@slt/services';
import { isNilOrEmptyString } from '@slt/utils';
import { cloneDeep } from 'lodash-es';
import { useMemo, useState } from 'react';

type ApportionDetailTableValues = ContrastRecordRespVO | ShopListDTO;
type ModalEditTableValues = ExpenseAndOtherIncomeBillDetailListParams & {
  apportionAmount?: string | number;
};

type ApportionAmountModalProps = {
  isView?: boolean;
  isShop?: boolean;
  detailList: ExpenseAndOtherIncomeBillDetailListParams[];
  value?: ValueType;
  onChange?: (value: ValueType | null) => void;
  editTableValue?: ApportionDetailTableValues[];
  editTableOnChange?:
    | ((value: ContrastRecordRespVO[]) => void)
    | ((value: ShopListDTO[]) => void);
  currentEditRecord: ApportionDetailTableValues;
} & ApportionDetailTableValues;

export const ApportionAmountModal = (props: ApportionAmountModalProps) => {
  const {
    isView = false,
    isShop = false,
    detailList,
    value,
    // onChange,
    editTableValue,
    editTableOnChange,
    currentEditRecord,
  } = props;

  // 分摊明细
  const detailModalColumns: EditableTableColumnType<ModalEditTableValues>[] = [
    {
      title: '费用项目名称',
      key: 'account',
      editable: false,
      fieldProps: {
        labelInValue: true,
      },
      render: (record) => {
        const { account } = record;
        return <Typography.Text>{account?.label}</Typography.Text>;
      },
    },
    {
      title: '分摊金额',
      key: 'apportionAmount',
      editable: true,
      valueType: 'inputNumber',
      fieldProps: {
        disabled: isView,
        precision: 2,
        stringMode: true,
      },
    },
  ];

  const { categoryShareAmountList } = currentEditRecord;

  const [modalTableValues, setModalTableValues] = useState<
    ModalEditTableValues[]
  >([]);

  const apportionAmountTotal = useMemo(() => {
    return retainNumberTwoDecimal(
      modalTableValues.reduce((sum, item) => {
        return sum + Number(item?.apportionAmount ?? 0);
      }, 0),
    );
  }, [modalTableValues]);

  const dataSource = useMemo(() => {
    const hasProjectDetailList = detailList.filter(
      (item) => item.account?.value,
    );
    const newData = hasProjectDetailList.map((item) => ({
      ...item,
      apportionAmount: categoryShareAmountList?.find(
        (i) => i.categoryId === item.account?.value,
      )?.shareAmount,
    })) as ModalEditTableValues[];
    setModalTableValues(newData);
    return newData;
  }, [detailList, categoryShareAmountList]);

  // 处理editTable
  const handleFormatEditTableValues = (newApportionAmount?: number) => {
    const editTableValues = cloneDeep(editTableValue) || [];
    const key = isShop ? 'id' : 'billId';
    // 拿到当前编辑行
    const currentEditRow = editTableValues?.find(
      (item) =>
        item[key as keyof ApportionDetailTableValues] ===
        currentEditRecord?.[key as keyof typeof currentEditRecord],
    );

    const newExpenseDetails = detailList.map((detailInfo) => {
      const account = modalTableValues.find(
        (item) => item.account?.value === detailInfo.accountId,
      );
      return {
        categoryId: detailInfo.accountId as string,
        shareAmount: account?.apportionAmount,
      };
    });

    const newEditTableValues = editTableValues.map((item) => {
      if (
        item[key as keyof ApportionDetailTableValues] ===
        currentEditRow?.[key as keyof typeof currentEditRow]
      ) {
        return {
          ...item,
          apportionAmount: newApportionAmount,
          categoryShareAmountList: newExpenseDetails,
        };
      }
      return item;
    });
    editTableOnChange?.(newEditTableValues as []);
  };

  const handleOk = (close: () => void) => {
    close();
    const hasAmountData = modalTableValues.filter(
      (i) => !isNilOrEmptyString(i.apportionAmount),
    );
    const apportionAmountTotal =
      hasAmountData && hasAmountData.length > 0
        ? hasAmountData.reduce((sum, item) => {
            return sum + Number(item.apportionAmount);
          }, 0)
        : undefined;
    const newApportionAmount = apportionAmountTotal
      ? retainNumberTwoDecimal(apportionAmountTotal)
      : apportionAmountTotal;
    // onChange?.(newApportionAmount);
    handleFormatEditTableValues(newApportionAmount);
    setModalTableValues([]);
  };

  const handleSave = (
    modalRecord?: ModalEditTableValues,
    dataSource?: ModalEditTableValues[],
  ) => {
    setModalTableValues((preValue) => {
      if (!preValue?.length) {
        return dataSource || [];
      }

      const newData = preValue.map((item) => {
        if (item.tempId === modalRecord?.tempId) {
          return modalRecord;
        }
        return item;
      });
      return newData;
    });
  };

  const ModalContent = (
    <Modal
      type="edit"
      title="分摊明细"
      size="s"
      destroyOnClose
      tableId="1761636363972"
      trigger={<EllipsisOutlined className="text-primary" />}
      onOk={handleOk}
      footer={(onCancel, onOk) => {
        return (
          <Flex justify="flex-end">
            <Button onClick={onCancel}>取消</Button>
            {isView ? null : (
              <Button type="primary" onClick={onOk} className="ml-xs">
                确定
              </Button>
            )}
          </Flex>
        );
      }}
      // onCancel={() => setModalTableValues([])}
    >
      <EditableTable
        id="1761795498407"
        columns={detailModalColumns}
        showIndex
        rowKey="tempId"
        pagination={false}
        dataSource={dataSource}
        handleSave={handleSave}
        summaryData={{
          apportionAmount: apportionAmountTotal,
        }}
      />
    </Modal>
  );

  return (
    <Flex className="h-full w-full pr-sm" justify="space-between">
      <TypographyV2.Text>
        {isNilOrEmptyString(value)
          ? null
          : retainNumberTwoDecimal(Number(value))}
      </TypographyV2.Text>
      {ModalContent}
    </Flex>
  );
};
