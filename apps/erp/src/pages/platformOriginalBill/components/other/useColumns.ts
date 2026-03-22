import { useShopList } from '@/hooks/useShopList';
import { Direction } from '@/pages/platformOriginalBill/constants';
import { ColumnWidth } from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import {
  basicQueryShopList,
  type StockPlatformBillOtherSearchDTO,
} from '@slt/services';
import { enumToOptions, PlatformTypeEnum } from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { useCommonColumns } from '../useCommonColumns';

/** 过滤掉线下和奇门店铺 */
const platformTypes = enumToOptions(PlatformTypeEnum)
  .filter(
    (item) =>
      ![PlatformTypeEnum.线下, PlatformTypeEnum.奇门].includes(
        item.value as PlatformTypeEnum,
      ),
  )
  .map((item) => item.value);

export const useColumns = () => {
  const { platformMappingList } = useShopList();
  const {
    commonSearchColumns,
    commonFirstFiveColumns,
    commonProjectBillColumns,
    commonBeforeSearchData,
  } = useCommonColumns<StockPlatformBillOtherSearchDTO>();

  const searchColumns = useMemo<QueryFormListItem[]>(() => {
    return [
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入账单项目',
        },
        formItemProps: {
          label: '账单项目',
          name: 'categoryName',
        },
      },
      {
        type: 'localSearchSelect',
        formItemProps: {
          label: '平台类型',
          name: 'platformTypeList',
        },
        fieldProps: {
          options: platformMappingList,
          fieldNames: {
            label: 'desc',
            value: 'value',
          },
          mode: 'multiple',
          maxTagCount: 'responsive',
          allowClear: true,
        },
      },
      {
        type: 'shopSelect',
        fieldProps: {
          request: basicQueryShopList,
          searchKey: 'shopName',
          mode: 'multiple',
          fieldNames: {
            label: 'shopName',
            value: 'id',
            searchKey: 'shopName',
          },
          params: {
            platformTypes,
          },
        },
        formItemProps: {
          label: '店铺',
          name: 'shopIdList',
        },
      },
      {
        // 记账时间范围
        type: 'rangePicker',
        fieldProps: {
          fieldNames: {
            start: 'occurrenceTimeStart',
            end: 'occurrenceTimeEnd',
          },
          startFormat: defaultDateFormat.startTime,
          endFormat: defaultDateFormat.lastTime,
          defaultValue: [dayjs().startOf('day').subtract(6, 'd'), dayjs()],
        },
        formItemProps: {
          label: '到账时间',
          name: 'occurrenceTime',
        },
      },
      {
        // 记录编号批量
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入记录编号',
          showConfig: false,
        },
        formItemProps: {
          label: '记录编号',
          name: 'recordNoList',
        },
      },
      // 线上单号 onlineNoList
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入线上单号',
          showConfig: false,
        },
        formItemProps: {
          label: '线上单号',
          name: 'onlineNoList',
        },
      },
      // 商户订单号 batchInput
      {
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商户订单号',
          showConfig: false,
        },
        formItemProps: {
          label: '商户订单号',
          name: 'merchantOrderNoList',
        },
      },
      // 账务类型
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入账务类型',
        },
        formItemProps: {
          label: '账务类型',
          name: 'bizAmountType',
        },
      },
      // 备注
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入备注',
        },
        formItemProps: {
          label: '备注',
          name: 'remark',
        },
      },
      // 自定义备注
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入自定义备注',
        },
        formItemProps: {
          label: '自定义备注',
          name: 'customRemark',
        },
      },
      // 收支方向
      {
        type: 'select',
        fieldProps: {
          placeholder: '请选择收支方向',
          options: enumToOptions(Direction),
        },
        formItemProps: {
          label: '收支方向',
          name: 'direction',
        },
      },
      ...commonSearchColumns,
    ];
  }, [commonSearchColumns, platformMappingList]);

  const columns = useMemo<
    BizTableColumnType<StockPlatformBillOtherSearchDTO>[]
  >(() => {
    return [
      ...commonFirstFiveColumns,
      {
        title: '账单流水号',
        dataIndex: 'bizSerialNo',
        key: 'bizSerialNo',
      },
      {
        title: '商户订单号',
        dataIndex: 'merchantOrderNo',
        key: 'merchantOrderNo',
      },
      {
        title: '线上单号',
        dataIndex: 'onlineNo',
        key: 'onlineNo',
      },
      {
        title: '商品名称',
        dataIndex: 'platformGoodsName',
        key: 'platformGoodsName',
      },
      {
        title: '到账时间',
        dataIndex: 'occurrenceTime',
        key: 'occurrenceTime',
        width: ColumnWidth.Time,
      },
      {
        title: '收入金额',
        dataIndex: 'incomeAmount',
        key: 'incomeAmount',
      },
      {
        title: '支出金额',
        dataIndex: 'spendAmount',
        key: 'spendAmount',
      },
      {
        title: '余额',
        dataIndex: 'balance',
        key: 'balance',
      },
      {
        title: '结算账户',
        dataIndex: 'bizFundingChannel',
        key: 'bizFundingChannel',
      },
      {
        title: '账务类型',
        dataIndex: 'bizAmountType',
        key: 'bizAmountType',
      },
      {
        title: '账单备注',
        dataIndex: 'remark',
        key: 'remark',
      },
      {
        title: '导入时间',
        dataIndex: 'gmtModified',
        key: 'gmtModified',
        width: ColumnWidth.Time,
      },
      {
        title: '导入人',
        dataIndex: 'createUserName',
        key: 'createUserName',
      },
      ...commonProjectBillColumns,
    ];
  }, [commonFirstFiveColumns, commonProjectBillColumns]);

  return { columns, searchColumns, commonBeforeSearchData };
};
