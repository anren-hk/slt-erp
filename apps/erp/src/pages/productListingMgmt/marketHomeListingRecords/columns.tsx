import {
  ColumnWidth,
  getDateTimeRanges,
  GoodsImage,
  Tag,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { MarketGoodsOperateRecordResponseVO } from '@slt/services';
import { DistributionTypeEnum } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { disabled31DaysDate } from '../utils';

export const searchColumns: QueryFormListItem[] = [
  {
    type: 'select',
    fieldProps: {
      options: [
        { label: '上架', value: '1' },
        { label: '下架', value: '2' },
      ],
    },
    formItemProps: {
      label: '操作类型',
      name: 'operateType',
    },
  },
  {
    type: 'batchInput',
    formItemProps: {
      label: '商品编码',
      name: 'distributionCodeList',
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '资料名称',
      name: 'distributionName',
    },
  },
  {
    type: 'batchInput',
    formItemProps: {
      label: 'ISBN',
      name: 'isbnList',
    },
  },
  {
    type: 'rangePicker',
    fieldProps: {
      needMinDate: true,
      allowClear: true,
      // 去除超过30天的日期
      presets: getDateTimeRanges()?.slice(0, -1),
      disabledDate: disabled31DaysDate,
      fieldNames: {
        start: 'operateTimeStart',
        end: 'operateTimeEnd',
      },
      showTime: {
        defaultValue: [
          dayjs('00:00:00', 'HH:mm:ss'),
          dayjs('23:59:59', 'HH:mm:ss'),
        ],
      },
    },
    formItemProps: {
      label: '操作时间',
      name: 'operateTime',
      initialValue: [
        dayjs().startOf('day').subtract(30, 'd'),
        dayjs().endOf('day'),
      ],
    },
  },
];

export const tableColumns: TableColumnType<MarketGoodsOperateRecordResponseVO>[] =
  [
    {
      title: '操作时间',
      key: 'operateTime',
      width: ColumnWidth.Time,
    },
    {
      title: '主图',
      key: 'mainUrl',
      render: (value: string) => {
        if (value) {
          return <GoodsImage size="small" key={value} src={value} />;
        }
        return null;
      },
    },
    {
      title: '商品编码',
      key: 'distributionCode',
    },
    {
      title: '资料名称',
      key: 'distributionName',
      render: (value: string, record) => {
        return (
          <span>
            {record.distributionType === DistributionTypeEnum.Distribution ? (
              <Tag color="blue">分销</Tag>
            ) : null}
            {value}
          </span>
        );
      },
    },
    {
      title: '图书名称',
      key: 'bookName',
    },
    {
      title: 'ISBN',
      key: 'isbn',
    },
    {
      title: '操作类型',
      key: 'operateType',
      render: (value: number) => {
        return !isNil(value)
          ? {
              1: '上架',
              2: '下架',
            }[value]
          : null;
      },
    },
    {
      title: '操作人',
      key: 'createUserName',
    },
  ];
