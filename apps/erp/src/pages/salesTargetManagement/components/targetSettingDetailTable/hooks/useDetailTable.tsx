import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  StockSaleTargetCreateDetailFormValue,
  TargetSettingDetailTableProps,
} from '../types';
import {
  Form,
  msgInfo,
  type EditableTableColumnType,
  type IOption,
} from '@slt/base-ui';
import {
  AssessmentDimensionEnumObj,
  AssessmentIndexEnumObj,
  type StockSaleTargetCreateParamsFormValue,
} from '../../../types';
import {
  getColumnsByTypeSelect,
  getDefaultDataByTypeSelect,
} from '../../../utils';
import {
  getAverageResultByMonth,
  getAverageResultByObject,
  getRecordRateByObject,
  getNewDataSourceByIdName,
  getNewDataSourceByObjectIdName,
  getNewDetailListBySelectedObject,
  getQuarterlyTotalData,
  getRecordDataRate,
  handleGetDetailListRate,
  handleGetDetailListRateByDeptSplitShop,
  getCompanyMonthSummaryData,
} from '../utils';
import {
  defaultEmptySelectMessage,
  zeroNumber,
  type CommonSelectEnumString,
} from '@slt/utils';
import { isNil } from 'lodash-es';
import type { BasicShopSearchInputDTO } from '@slt/services';
import { useDetailListContext } from '../utils/PageContext';

export const useDetailTable = (options: TargetSettingDetailTableProps) => {
  const {
    isView,
    totalTarget,
    decomposeMonth,
    decomposeDept,
    decomposeShop,
    assessIndex,
    assessDimension,
    editableTableRef,
    isHasEdit,
    value,
    onChange,
  } = options;
  const { removeSelectedDepartment, removeShopOptions, removeGoodOptions } =
    useDetailListContext();
  const form = Form.useFormInstance<StockSaleTargetCreateParamsFormValue>();

  const [selectedRows, setSelectedRows] = useState<
    StockSaleTargetCreateDetailFormValue[]
  >([]);
  const [expandedRowKeys, setExpandedRowKeys] = useState<string[]>([]);

  useEffect(() => {
    // totalTarget变化，都需要将选项置空
    setSelectedRows([]);
  }, [totalTarget]);

  const onExpand = useCallback(
    (record: StockSaleTargetCreateDetailFormValue) => {
      const newExpandedRowKeys = expandedRowKeys.includes(record.uid)
        ? expandedRowKeys.filter((key) => key !== record.uid)
        : [...expandedRowKeys, record.uid];
      setExpandedRowKeys(newExpandedRowKeys);
    },
    [expandedRowKeys],
  );

  /** 不需要展示添加/删除按钮(公司+只分解到月) */
  const noShowOperationBtn = useMemo(
    () =>
      assessDimension === AssessmentDimensionEnumObj.公司 &&
      decomposeMonth &&
      !(decomposeDept || decomposeShop),
    [assessDimension, decomposeDept, decomposeShop, decomposeMonth],
  );

  const companyMonthSummaryData = useMemo(() => {
    if (!noShowOperationBtn) {
      return undefined;
    }
    return getCompanyMonthSummaryData(value ?? []);
  }, [value, noShowOperationBtn]);

  // 是否是部门+分解到店铺
  const isDepartmentAndDecomposeShop = useMemo(() => {
    return assessDimension === AssessmentDimensionEnumObj.部门 && decomposeShop;
  }, [assessDimension, decomposeShop]);

  const selectedRowKeys = useMemo(() => {
    // 编辑有detailId，新增没有（只有uid）
    return selectedRows.map((row) => row.uid);
  }, [selectedRows]);

  const columns = useMemo(() => {
    // 每次columns的改变，需要重置选中行
    // NOTE：可能需要重新获取数据
    setSelectedRows([]);
    return getColumnsByTypeSelect({
      form,
      assessIndex,
      assessDimension,
      isSplitToDepartment: !!decomposeDept,
      isSplitToStore: !!decomposeShop,
      isSplitToMonth: !!decomposeMonth,
      expandedRowKeys,
      isView,
      onExpand,
    }) as EditableTableColumnType<StockSaleTargetCreateDetailFormValue>[];
  }, [
    form,
    isView,
    assessIndex,
    assessDimension,
    decomposeDept,
    decomposeMonth,
    decomposeShop,
    expandedRowKeys,
    onExpand,
  ]);

  useEffect(() => {
    if (assessDimension === AssessmentDimensionEnumObj.部门 && decomposeShop) {
      if (value?.length) {
        // 执行默认展开
        setExpandedRowKeys(value.map((item) => item.uid));
      }
    }
  }, [assessDimension, decomposeShop, value]);

  const handleAddRow = useCallback(() => {
    const newItem = getDefaultDataByTypeSelect({
      assessDimension,
      isSplitToDepartment: !!decomposeDept,
      isSplitToStore: !!decomposeShop,
      isSplitToMonth: !!decomposeMonth,
    })[0];
    const newValue = [...(value ?? [])];
    if (newItem) {
      newValue.push(newItem);
    }
    if (assessDimension === AssessmentDimensionEnumObj.部门 && decomposeShop) {
      // 添加就展开
      setExpandedRowKeys((prev) => [...prev, newItem.uid]);
    }

    onChange?.(newValue);
  }, [
    value,
    onChange,
    assessDimension,
    decomposeShop,
    decomposeDept,
    decomposeMonth,
  ]);

  const handleDeleteRow = useCallback(() => {
    if (selectedRowKeys.length === 0) {
      msgInfo('请先勾选数据');
      return;
    }
    if (!isDepartmentAndDecomposeShop) {
      // 从state中删除
      selectedRows.forEach((row) => {
        if ('deptId' in row) {
          removeSelectedDepartment(row.deptId ?? (row.objectId as IOption[]));
        }
        if ('shopId' in row) {
          removeShopOptions(
            (row.shopId as BasicShopSearchInputDTO[]) ??
              (row.objectId as BasicShopSearchInputDTO[]),
          );
        }
        if ('goodsId' in row) {
          removeGoodOptions(
            row.goodsId ?? (row.objectId as CommonSelectEnumString[]),
          );
        }
      });
      onChange?.(
        value?.filter((row) => !selectedRowKeys.includes(row.uid)) ?? [],
      );
      setSelectedRows([]);
      // 从expandedRowKeys删除已选择的
      setExpandedRowKeys(
        expandedRowKeys.filter((key) => !selectedRowKeys.includes(key)),
      );
      return;
    }

    const { newDetailList, deletedDeptList, deletedShopList } =
      getNewDetailListBySelectedObject({
        selectedRows,
        dataList: value ?? [],
      });

    deletedDeptList.forEach((row) => {
      if ('deptId' in row) {
        removeSelectedDepartment(row.deptId ?? (row.objectId as IOption[]));
      }

      row.children?.forEach((child) => {
        if ('shopId' in child) {
          removeShopOptions(
            (child.shopId as BasicShopSearchInputDTO[]) ??
              (child.objectId as BasicShopSearchInputDTO[]),
          );
        }
      });
    });

    deletedShopList.forEach((row) => {
      if ('shopId' in row) {
        removeShopOptions(
          (row.shopId as BasicShopSearchInputDTO[]) ??
            (row.objectId as BasicShopSearchInputDTO[]),
        );
      }
    });

    onChange?.(newDetailList);
    setSelectedRows([]);
    // 从expandedRowKeys删除已选择的
    setExpandedRowKeys(
      expandedRowKeys.filter((key) => !selectedRowKeys.includes(key)),
    );
  }, [
    onChange,
    value,
    selectedRowKeys,
    selectedRows,
    expandedRowKeys,
    isDepartmentAndDecomposeShop,
    removeShopOptions,
    removeSelectedDepartment,
    removeGoodOptions,
  ]);

  const handleSave = useCallback(
    (
      // 编辑后的当前行数据
      record?: StockSaleTargetCreateDetailFormValue,
      // 编辑后的新数据
      dataSource?: StockSaleTargetCreateDetailFormValue[],
      changed?: Partial<StockSaleTargetCreateDetailFormValue>,
    ) => {
      if (!dataSource?.length || !changed || !record) {
        onChange?.([]);
        return;
      }

      isHasEdit.current = true;
      // changed只会是：deptId、shopId、goodsId、objectId和不同类型的targetValue
      // 只需要判断字段名称是否包含target，来决定是否需要处理数据
      const changedKey = Object.keys(changed)[0];

      // NOTE:因为会有Target的情况，这里不行转小写，就值写arget
      if (!changedKey.includes('arget')) {
        // 需要判断是否是选择的对象，如果是对象，需要区分当前是店铺还是部门
        if (changedKey === 'objectId') {
          const newDataSource = getNewDataSourceByObjectIdName({
            dataSource,
            record,
            changedKey,
          });
          onChange?.(newDataSource);
        } else {
          const newDataSource = getNewDataSourceByIdName({
            dataSource: dataSource,
            record,
            changedKey,
          });
          onChange?.(newDataSource);
        }
        return;
      }

      let newRecord: StockSaleTargetCreateDetailFormValue;
      if (isDepartmentAndDecomposeShop) {
        // 注意：部门分解到店铺，如果编辑的是店铺，这里的newRecord是部门的数据
        newRecord = getRecordRateByObject({
          dataSource,
          record,
          changed,
          totalTargetValue: totalTarget ?? zeroNumber,
        });
      } else {
        // 处理输入目标金额
        newRecord = getRecordDataRate({
          record,
          changed,
          totalTargetValue: totalTarget ?? zeroNumber,
          isDepartmentAndDecomposeShop: false,
        });
      }

      const newDataSource = dataSource.map((row) => {
        return row.uid === newRecord.uid ? newRecord : row;
      });
      if (!changedKey.includes('arget')) {
        // 如果公司+只分解到月，则计算季度总目标
        onChange?.(
          noShowOperationBtn
            ? (getQuarterlyTotalData(
                newDataSource,
              ) as StockSaleTargetCreateDetailFormValue[])
            : newDataSource,
        );
        return;
      }

      // 改动的是否是部门下面的店铺
      const isDeptShop = isDepartmentAndDecomposeShop && 'shopId' in record;
      // 需要重新计算所有数据的占比和处理尾差
      const newFormatData = isDepartmentAndDecomposeShop
        ? handleGetDetailListRateByDeptSplitShop({
            dataSource: newDataSource,
            record,
            totalTargetValue: totalTarget ?? zeroNumber,
            changedKey,
            isDeptShop,
          })
        : handleGetDetailListRate({
            dataSource: newDataSource,
            totalTargetValue: totalTarget ?? zeroNumber,
          });

      onChange?.(
        noShowOperationBtn
          ? (getQuarterlyTotalData(
              newFormatData,
            ) as StockSaleTargetCreateDetailFormValue[])
          : newFormatData,
      );
    },
    [
      onChange,
      totalTarget,
      noShowOperationBtn,
      isDepartmentAndDecomposeShop,
      isHasEdit,
    ],
  );

  const getRowClassName = useCallback(
    (record: StockSaleTargetCreateDetailFormValue) => {
      if (record?.month?.includes('小计')) {
        return 'sub-total-row';
      }
      return '';
    },
    [],
  );

  const getCheckboxProps = useCallback(
    (record: StockSaleTargetCreateDetailFormValue) => {
      return {
        disabled: record?.month?.includes('小计'),
      };
    },
    [],
  );

  const handleBeforeAverage = useCallback(() => {
    if (selectedRows.length === 0) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }
    if (!value || value?.length === 0) {
      msgInfo('请先添加数据');
      return;
    }
    if (isNil(totalTarget)) {
      msgInfo('请先输入总目标');
      return;
    }
    return true;
  }, [selectedRows, totalTarget, value]);

  const handleAfterAverage = useCallback(
    (
      newSelectedRows: StockSaleTargetCreateDetailFormValue[],
      hasCalculateQuarterlyTotal = false,
    ) => {
      const newValue = value?.map((row) => {
        const currentRow = newSelectedRows.find((item) => item.uid === row.uid);
        return currentRow ? currentRow : row;
      });
      const newDataSource = hasCalculateQuarterlyTotal
        ? (getQuarterlyTotalData(
            newValue ?? [],
          ) as StockSaleTargetCreateDetailFormValue[])
        : newValue;
      onChange?.(newDataSource ?? []);
      setSelectedRows([]);
    },
    [value, onChange],
  );

  /** 按对象平均分配 */
  const handleAverageByObject = useCallback(() => {
    const canAverage = handleBeforeAverage();
    if (!canAverage) {
      return;
    }

    const newSelectedRows = getAverageResultByObject({
      totalTargetValue: totalTarget ?? zeroNumber,
      selectedRows,
      isDepartmentAndDecomposeShop,
      detailList: value ?? [],
      isNeedInt: assessIndex === AssessmentIndexEnumObj.销售数量,
    });
    handleAfterAverage(newSelectedRows);
  }, [
    handleBeforeAverage,
    handleAfterAverage,
    selectedRows,
    totalTarget,
    isDepartmentAndDecomposeShop,
    value,
    assessIndex,
  ]);

  /** 按月平均分配 */
  const handleAverageByMonth = useCallback(() => {
    const canAverage = handleBeforeAverage();
    if (!canAverage) {
      return;
    }

    let newSelectedRows: StockSaleTargetCreateDetailFormValue[] = [];
    if (noShowOperationBtn) {
      newSelectedRows = getAverageResultByObject({
        totalTargetValue: totalTarget ?? zeroNumber,
        selectedRows,
        isDepartmentAndDecomposeShop,
        detailList: value ?? [],
        isNeedInt: assessIndex === AssessmentIndexEnumObj.销售数量,
      });
      handleAfterAverage(newSelectedRows, true);
    } else {
      newSelectedRows = getAverageResultByMonth({
        totalTargetValue: totalTarget ?? zeroNumber,
        selectedRows,
        isDepartmentAndDecomposeShop,
        detailList: value ?? [],
        isNeedInt: assessIndex === AssessmentIndexEnumObj.销售数量,
      });
      handleAfterAverage(newSelectedRows);
    }
  }, [
    handleBeforeAverage,
    handleAfterAverage,
    selectedRows,
    totalTarget,
    noShowOperationBtn,
    isDepartmentAndDecomposeShop,
    value,
    assessIndex,
  ]);

  return {
    editableTableRef,
    selectedRows,
    selectedRowKeys,
    columns,
    noShowOperationBtn,
    expandedRowKeys,
    companyMonthSummaryData,
    onExpand,
    setSelectedRows,
    handleAddRow,
    handleDeleteRow,
    handleSave,
    getRowClassName,
    getCheckboxProps,
    handleAverageByObject,
    handleAverageByMonth,
  };
};
