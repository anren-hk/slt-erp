import {
  ColumnWidth,
  getDateTimeRanges,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { enumTransformArray } from '@slt/base-utils';
import {
  hubDockingERPPage,
  type hubDockingErpDetailListDTO,
  type HubDockingERPPageDTO,
} from '@slt/services';
import { CaptureProductTypeEnum, enumToOptions } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { ResultModal } from './ResultModal';
import type { QueryFormListItem } from '@slt/biz-ui';

const { Text } = Typography;

enum DownloadStatus {
  '抓取中' = 1,
  '全部成功' = 2,
  '部分成功' = 3,
  '全部失败' = 4,
}

export const useSearchColumns = () => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      fieldProps: {
        needMinDate: true,
        allowClear: true,
        // 去除超过30天的日期
        presets: getDateTimeRanges()?.slice(0, -1),

        fieldNames: {
          start: 'startTime',
          end: 'endTime',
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
    {
      type: 'apiSelect',
      formItemProps: {
        label: '抓取ERP',
        name: 'erpDockingId',
      },
      fieldProps: {
        request: hubDockingERPPage,
        searchKey: 'erpName',
        transformData: (data: { list: HubDockingERPPageDTO[] }) => {
          return data?.list?.map((item) => ({
            erpName: `${item.erpName}`,
            id: item.id,
          }));
        },
        fieldNames: {
          label: 'erpName',
          value: 'id',
        },
      },
    },

    {
      type: 'select',
      fieldProps: {
        options: enumTransformArray(CaptureProductTypeEnum),
      },
      formItemProps: {
        label: '触发方式',
        name: 'downloadType',
      },
    },
    {
      type: 'select',
      fieldProps: {
        options: [
          {
            label: '单品',
            value: '单品',
          },
          {
            label: '组合品',
            value: '组合品',
          },
        ],
      },
      formItemProps: {
        label: '抓取商品类型',
        name: 'bizDesc',
      },
    },
    {
      type: 'select',
      fieldProps: {
        options: enumToOptions(DownloadStatus),
      },
      formItemProps: {
        label: '抓取状态',
        name: 'downloadStatus',
      },
    },
    {
      formItemProps: {
        label: '商品编码',
        name: 'goodsNo',
      },
      key: 'goodsNo',
      type: 'batchInput',
      fieldProps: {
        placeholder: '请输入商品编码',
        allowClear: true,
      },
    },
    {
      formItemProps: {
        label: '商品名称',
        name: 'goodsName',
      },
      key: 'goodsName',
      type: 'input',
      fieldProps: {
        placeholder: '请输入商品名称',
        allowClear: true,
      },
    },
  ];
  return searchColumns;
};

export const tableColumns: TableColumnType<hubDockingErpDetailListDTO>[] = [
  {
    title: '操作时间',
    key: 'gmtCreate',
    width: ColumnWidth.Time,
  },

  {
    title: '抓取ERP',
    key: 'erpName',
  },
  {
    title: '触发方式',
    key: 'downloadType',
    render: (value) => {
      return CaptureProductTypeEnum[value];
    },
  },
  {
    title: '抓取商品类型',
    key: 'bizDesc',
  },
  {
    title: '抓取状态',
    key: 'downloadStatus',
    render: (value: string) => {
      if (isNil(value)) {
        return '-';
      }

      const statusColorMap: Record<
        number,
        'warning' | 'success' | 'danger' | undefined
      > = {
        [DownloadStatus.抓取中]: 'warning',
        [DownloadStatus.部分成功]: 'success',
        [DownloadStatus.全部失败]: 'danger',
        [DownloadStatus.全部成功]: 'success',
      };
      const color = statusColorMap[Number(value)];

      return <Text type={color}>{DownloadStatus[Number(value)]}</Text>;
    },
  },
  {
    title: '抓取商品数量',
    key: 'totalNum',
  },
  {
    title: '成功数量',
    key: 'successNum',
    render: (value: number) => {
      if (isNil(value)) {
        return '-';
      }
      return <Text type="success">{value}</Text>;
    },
  },
  {
    title: '失败数量',
    key: 'failedNum',
    render: (value: number) => {
      if (isNil(value)) {
        return '-';
      }
      return <Text type="danger">{value}</Text>;
    },
  },
  {
    title: '操作人',
    key: 'createUserName',
  },
  {
    title: '操作',
    key: 'actions',
    render: (v, record) => {
      if (record.downloadStatus === DownloadStatus.抓取中) {
        return <></>;
      }
      return <ResultModal dockingId={record.id} rowData={record} />;
    },
  },
];
