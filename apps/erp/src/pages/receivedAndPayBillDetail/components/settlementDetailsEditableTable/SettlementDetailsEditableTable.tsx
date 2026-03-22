import { maxBillDetailNum } from '@/constants/bill';
import type { BillActionType } from '@/hooks/bizHooks/useBillOperate';
import { useTabSearch, useTabSearchParams } from '@/store/system';
import {
  Checkbox,
  Condition,
  EditableTable,
  Flex,
  Form,
  LinkButton,
  Modal,
  msgInfo,
  msgWarn,
  PayCircleOutlined,
  RedoOutlined,
  SysTooltip,
  Typography,
  type CheckboxChangeEvent,
  type EditableTableRef,
  type RcTableReference,
} from '@slt/base-ui';
import {
  retainNumberTwoDecimal,
  toNumber,
  type CommonRecord,
} from '@slt/base-utils';
import {
  basicFinanceContrastFindContrastRecord,
  type BusinessBillListDTO,
  type ContrastQuery,
  type ContrastRecordRespVO,
} from '@slt/services';
import { BillTypeEnum, isNilOrEmptyString } from '@slt/utils';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ForwardedRef,
  type LegacyRef,
} from 'react';
import { AddSettlementDetailModal } from '../addSettlementDetailModal/AddSettlementDetailModal';
import { useColumns } from './useColumns';
import { useMutation } from '@slt/net-query';
import { isNil } from 'lodash-es';
import type { FinanceAdvanceFinanceBillFrom } from '../../types';

type SettlementDetailsEditableTableProps = {
  type: BillActionType;
  isPay?: boolean;
  settleEditableTableRef?: ForwardedRef<EditableTableRef>;
  value?: BusinessBillListDTO[];
  onChange?: (value: CommonRecord[]) => void;
};

export const SettlementDetailsEditableTable = ({
  type,
  isPay,
  settleEditableTableRef,
  value,
  onChange,
}: SettlementDetailsEditableTableProps) => {
  const isViewMode = type === 'view';
  const isAddMode = type === 'add';

  const searchParams = useTabSearchParams();
  const id = searchParams.get('id');

  const { tabSearch } = useTabSearch();

  const form = Form.useFormInstance<FinanceAdvanceFinanceBillFrom>();

  const clientName = isPay ? '供应商' : '客户';

  const payText = isPay ? '付' : '收';

  const customer = Form.useWatch('customer', form);

  const detailList = Form.useWatch('detailList', form);

  const prePayment = Form.useWatch('prePayment', form);

  const discount = Form.useWatch('discount', form);

  const orderCanRechargedAmount = useMemo(() => {
    return parseFloat(
      (
        (detailList?.reduce((sum: number, row: CommonRecord) => {
          return sum + (toNumber(row.amount) ?? 0);
        }, 0) ?? 0) +
        (toNumber(Number(prePayment)) ?? 0) +
        (toNumber(discount) ?? 0)
      ).toFixed(2),
    );
  }, [detailList, discount, prePayment]);

  const customerIds = useMemo(() => {
    return customer?.value ? [customer?.value] : [];
  }, [customer]);

  const [editableLoading, setEditableLoading] = useState(false);

  const [selectedRows, setSelectedRows] = useState<CommonRecord[]>([]);

  const [showAllDataSource, setShowAllDataSource] = useState(true);

  const [hideRowKeys, setHideRowKeys] = useState<string[]>([]);

  const { mutate: findContrastRecord } = useMutation(
    basicFinanceContrastFindContrastRecord,
  );

  const { columns } = useColumns({ isViewMode, isAddMode, isPay });

  const resetHideRowKeys = useCallback(() => {
    // 结算明细添加、删除、加载全部单据、自动分配金额后，需要展示所有行(取消选中[只展示结算金额为空的数据]checkbox)
    setShowAllDataSource(true);
    setHideRowKeys([]);
  }, []);

  const transformBillListToDetail = (billList?: ContrastRecordRespVO[]) => {
    return billList?.map((row) => {
      const {
        id,
        billDateTime,
        billNo,
        receiveAmount,
        arrearsAmount,
        ...rest
      } = row;
      return {
        ...rest,
        arrearsAmount,
        receiveAmount,
        businessBillId: id,
        businessBillNo: billNo,
        businessBillTime: billDateTime,
        currentReceivedAmount: retainNumberTwoDecimal(
          (Number(receiveAmount) || 0) - (Number(arrearsAmount) || 0),
        ).toFixed(2),
      };
    });
  };

  /** 结算明细添加单据 */
  const handleAddRow = useCallback(
    (selectedRows?: CommonRecord[]) => {
      const newSelectedRows = transformBillListToDetail(selectedRows);
      onChange?.([...(value ?? []), ...(newSelectedRows ?? [])]);
      resetHideRowKeys();
    },
    [value, onChange, resetHideRowKeys],
  );

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((row) => row.businessBillId);
  }, [selectedRows]);

  /** 删除单据 */
  const handleDeleteRow = useCallback(() => {
    if (!selectedRowKeys.length) {
      msgInfo('请先勾选数据');
      return;
    }

    const newValue =
      value?.filter((r) => !selectedRowKeys.includes(r.businessBillId)) ?? [];

    onChange?.(newValue);
    setSelectedRows([]);
    resetHideRowKeys();
  }, [value, selectedRowKeys, onChange, resetHideRowKeys]);

  /** 修改结算明细编辑表格数据 */
  const handleSave = useCallback(
    (_?: CommonRecord, list?: CommonRecord[]) => {
      if (!list?.length) {
        onChange?.([]);
        return;
      }

      const newListKeys = list.map((r) => r?.businessBillId ?? '');
      const newDataSource =
        value?.map((r) => {
          const currentIdx = newListKeys.indexOf(r.businessBillId);
          return currentIdx > -1 ? list[currentIdx] : r;
        }) ?? [];

      onChange?.(newDataSource);
    },
    [onChange, value],
  );

  /** 自动分配金额 */
  const handleAutoAllocation = useCallback(() => {
    if (!orderCanRechargedAmount) {
      msgInfo('请先填写收款金额后再分配');
      return;
    }
    let newValue = [...(value ?? [])];
    if (orderCanRechargedAmount < 0) {
      let remainingAmount = orderCanRechargedAmount;
      newValue = newValue.map((item) => {
        const arrearsAmount = toNumber(item.arrearsAmount) ?? 0;
        if (arrearsAmount < 0 && remainingAmount < 0) {
          const allocation = Math.max(arrearsAmount, remainingAmount);
          remainingAmount -= allocation;
          return {
            ...item,
            settlementAmount: allocation,
          };
        } else {
          return {
            ...item,
            settlementAmount: undefined,
          };
        }
      });
    } else {
      let remainingAmount = orderCanRechargedAmount;

      // 先遍历用orderCanRechargedAmount减去所有为负数的arrearsAmount，并将其settlementAmount设置为对应的arrearsAmount
      newValue = newValue.map((item) => {
        const arrearsAmount = toNumber(item.arrearsAmount) ?? 0;

        if (arrearsAmount < 0) {
          const allocation = Math.min(arrearsAmount, remainingAmount);
          remainingAmount -= allocation;
          return {
            ...item,
            settlementAmount: allocation,
          };
        } else {
          return {
            ...item,
          };
        }
      });

      // 然后再用新的orderCanRechargedAmount对所有正数进行分配
      newValue = newValue.map((item) => {
        const arrearsAmount = toNumber(item.arrearsAmount) ?? 0;
        if (arrearsAmount > 0 && remainingAmount > 0) {
          const allocation = Math.min(arrearsAmount, remainingAmount);
          remainingAmount -= allocation;
          return {
            ...item,
            settlementAmount: allocation,
          };
        } else if (remainingAmount === 0 && arrearsAmount > 0) {
          return {
            ...item,
            settlementAmount: undefined,
          };
        } else {
          return {
            ...item,
          };
        }
      });
    }

    const finalValue = newValue.map((r) => {
      const { settlementAmount, ...rest } = r;
      // 本次结算金额要处理小数精度问题
      const newAmount = isNil(settlementAmount)
        ? undefined
        : retainNumberTwoDecimal(settlementAmount);
      return {
        ...rest,
        settlementAmount: newAmount,
      };
    });
    onChange?.(finalValue);
    resetHideRowKeys();
  }, [orderCanRechargedAmount, value, onChange, resetHideRowKeys]);

  /** 加载全部单据 */
  const handleLoadAll = useCallback(async () => {
    if (customerIds.length) {
      setEditableLoading(true);
      const response = await findContrastRecord({
        page: 1,
        pageSize: maxBillDetailNum,
        customerIds,
        billId: id ?? undefined,
        queryType: isPay ? 2 : 1,
      }).finally(() => {
        setEditableLoading(false);
      });

      const { list = [], total = 0, totalPage = 0 } = response.data ?? {};
      const data = transformBillListToDetail(list) || [];

      const changeData = () => {
        onChange?.(data);
        resetHideRowKeys();
      };

      if (totalPage > 1) {
        Modal.confirm({
          title: '提示',
          content: (
            <div>
              <Typography.Text>
                单次{payText}款结算明细最多支持{maxBillDetailNum}
                条，当前客户的全部单据共{total}
                条，系统会自动过滤掉超过{maxBillDetailNum}条的单据，是否确认继续
              </Typography.Text>
              <br />
              <Typography.Text type="secondary">
                注：也可取消后手工添加单据
              </Typography.Text>
            </div>
          ),
          onOk: () => {
            changeData();
          },
        });
      } else {
        changeData();
      }
    } else {
      msgWarn(`请先选择${clientName}`);
    }
  }, [
    clientName,
    customerIds,
    id,
    isPay,
    payText,
    findContrastRecord,
    onChange,
    resetHideRowKeys,
  ]);

  /** 勾选/取消 只展示结算金额为空的单据 */
  const handleCheckboxChange = useCallback(
    (e: CheckboxChangeEvent) => {
      const checked = e.target.checked;
      const newHideRowKeys =
        value?.reduce((total: string[], r) => {
          const { settlementAmount, businessBillId } = r;
          if (checked && !isNilOrEmptyString(settlementAmount)) {
            total.push(businessBillId);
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
    if (tabSearch?.ids || tabSearch?.statementNoList) {
      setEditableLoading(true);
      const params: ContrastQuery = {
        page: 1,
        pageSize: maxBillDetailNum,
        customerIds: [tabSearch?.customer.value as string],
        queryType: isPay ? 2 : 1, // 2-付款单，1-收款单
        ids: tabSearch?.ids as string[],
        statementNoList: tabSearch?.statementNoList as string[],
      };
      void findContrastRecord(params)
        .then((res) => {
          if (res.success && res.data) {
            const { list = [] } = res.data;
            const data = list.map((item) => {
              const {
                id,
                billDateTime,
                billNo,
                receiveAmount,
                arrearsAmount,
                ...rest
              } = item;
              const price =
                (Number(receiveAmount) || 0) - (Number(arrearsAmount) || 0);

              const newItem: CommonRecord = {
                ...rest,
                receiveAmount,
                arrearsAmount,
                currentReceivedAmount: price.toFixed(2),
                businessBillId: id,
                businessBillNo: billNo,
                businessBillTime: billDateTime,
              };

              if (tabSearch.arrearsAmount && arrearsAmount) {
                newItem.settlementAmount = arrearsAmount;
              }

              return newItem;
            });

            onChange?.(data);
            if (list.length === 0) {
              msgWarn(`所选单据待${payText}金额均为0，没有可以用于结算的单据`);
            }
          }
        })
        .finally(() => {
          setEditableLoading(false);
        });
    }
    // onChange依赖会导致无限刷新
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabSearch]);

  /** 本次结算金额 */
  const allSettlementAmount = useMemo(() => {
    const price = value?.reduce((sum: number, row: CommonRecord) => {
      return sum + (toNumber(row.settlementAmount) ?? 0);
    }, 0);
    return retainNumberTwoDecimal(price ?? 0).toFixed(2);
  }, [value]);

  const allReceiveAmount = useMemo(() => {
    const price = value?.reduce((sum: number, row: CommonRecord) => {
      return sum + (toNumber(row.receiveAmount) ?? 0);
    }, 0);
    return retainNumberTwoDecimal(price ?? 0).toFixed(2);
  }, [value]);

  const allArrearsAmount = useMemo(() => {
    const price = value?.reduce((sum: number, row: CommonRecord) => {
      return sum + (toNumber(row.arrearsAmount) ?? 0);
    }, 0);

    return retainNumberTwoDecimal(price ?? 0).toFixed(2);
  }, [value]);

  const allWaitSettlementAmount = useMemo(() => {
    const price = value?.reduce((sum: number, row: CommonRecord) => {
      return (
        sum +
        (toNumber(row.arrearsAmount) ?? 0) -
        (toNumber(row.settlementAmount) ?? 0)
      );
    }, 0);
    return retainNumberTwoDecimal(price ?? 0).toFixed(2);
  }, [value]);

  const allCurrentReceivedAmount = useMemo(() => {
    const price = value?.reduce((sum: number, row: CommonRecord) => {
      const currentAmount = toNumber(row.currentReceivedAmount);
      const value = currentAmount ?? 0;
      return sum + (Number.isNaN(value) ? 0 : value);
    }, 0);

    return retainNumberTwoDecimal(price ?? 0).toFixed(2); // 确保返回的是一个有效的数值
  }, [value]);

  const dataSource = useMemo(() => {
    if (!value?.length) {
      return [];
    }

    return value.filter((r) =>
      hideRowKeys.length
        ? !hideRowKeys.includes(r?.businessBillId ?? '')
        : true,
    );
  }, [hideRowKeys, value]);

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
      <Condition visible={!isViewMode}>
        <Flex gap={12} className="w-full">
          <AddSettlementDetailModal
            echoData={value}
            customerIds={customerIds}
            billId={id ?? undefined}
            onOk={handleAddRow}
            isPay={isPay}
          />
          <LinkButton sceneType="delete" onClick={handleDeleteRow}>
            删除单据
          </LinkButton>
          <LinkButton icon={<RedoOutlined />} onClick={handleLoadAll}>
            加载全部单据
          </LinkButton>
          <Flex align="center">
            <LinkButton
              icon={<PayCircleOutlined />}
              onClick={handleAutoAllocation}
            >
              自动分配金额
            </LinkButton>
            <SysTooltip
              className="text-primary"
              title={
                <>
                  <div>
                    1、编辑单据自动分配金额时，会按照单据当前实际的待结算金额来分配到本次结算金额，而不是金额字段分配
                  </div>
                  <div>
                    2、本次{payText}
                    款金额为负数时，优先分配待结算金额为负数的单据，没有负数单据则不自动分配；本次
                    {payText}
                    款金额为正数时，优先分配待结算金额为负数的单据分配完后按顺序分配，直到金额分配完为止
                  </div>
                </>
              }
            />
          </Flex>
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
        ref={settleEditableTableRef as LegacyRef<RcTableReference>}
        resizableHeader
        pagination={false}
        columns={columns}
        showIndex
        virtual
        dataSource={dataSource}
        loading={editableLoading}
        rowSelection={
          isViewMode
            ? undefined
            : {
                type: 'checkbox',
                columnWidth: 50,
                selectedRowKeys,
                onChange: (_, selectedRows) => {
                  setSelectedRows(selectedRows);
                },
              }
        }
        scroll={{ y: 300 }}
        handleSave={handleSave}
        rowKey="businessBillId"
        id={`${isPay ? BillTypeEnum['付款单'] : BillTypeEnum['收款单']}_businessBillListTable`}
        summaryData={{
          receiveAmount: allReceiveAmount,
          settlementAmount: allSettlementAmount,
          arrearsAmount: allArrearsAmount,
          waitSettlementAmount: allWaitSettlementAmount,
          currentReceivedAmount: allCurrentReceivedAmount,
        }}
      />
    </Flex>
  );
};
