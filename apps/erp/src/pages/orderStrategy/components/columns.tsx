import {
  Flex,
  Switch,
  TableOperationGroup,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import { enableBooleanOptions } from '@slt/utils';
import type { EditExtraParams } from './strategyList/StrategyList.types';

enum ValidityStatusEnum {
  '未开始' = 1,
  '生效中' = 2,
  '已失效' = 3,
}

export type ExtraQueryFormItemColumn = {
  index: number;
  content: QueryFormListItem;
};

export const getSearchColumns = ({
  extraColumns,
  filterKeys,
}: {
  extraColumns?: ExtraQueryFormItemColumn[];
  filterKeys?: string[];
}) => {
  const basicColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      formItemProps: { label: '创建时间', name: 'create' },
      fieldProps: {
        needMinDate: true,
        format: 'YYYY-MM-DD',
        allowClear: true,
        fieldNames: {
          start: 'createStartTime',
          end: 'createEndTime',
        },
      },
    },
    {
      type: 'input',
      formItemProps: { label: '策略名称', name: 'strategyName' },
      fieldProps: {
        placeholder: '请输入',
      },
    },
    {
      type: 'input',
      formItemProps: { label: '策略编号', name: 'strategyNo' },
      fieldProps: {
        placeholder: '请输入',
      },
    },
    {
      type: 'select',
      formItemProps: { label: '是否启用', name: 'enable' },
      fieldProps: {
        placeholder: '请选择',
        options: enableBooleanOptions,
      },
    },
    {
      key: 'spuNos',
      type: 'batchInput',
      formItemProps: {
        label: '商品编码',
        name: 'spuNos',
      },
      fieldProps: {
        placeholder: `请输入商品编码`,
        allowClear: true,
        showConfig: false,
      },
    },
    {
      key: 'skuNos',
      type: 'batchInput',
      formItemProps: {
        label: '规格编码',
        name: 'skuNos',
      },
      fieldProps: {
        placeholder: `请输入规格编码`,
        allowClear: true,
        showConfig: false,
      },
    },
  ];

  if (extraColumns?.length) {
    extraColumns.forEach((item) => {
      const { index, content } = item;
      basicColumns.splice(index, 0, content);
    });
  }

  return basicColumns.filter(
    ({ formItemProps }) => !filterKeys?.includes(formItemProps?.name),
  );
};

export type ExtraTableColumn<DTO extends CommonRecord> = {
  index: number;
  content: TableColumnType<DTO>;
};

export const getTableColumns = ({
  filterKeys,
  extraColumns,
  onEdit,
  onDelete,
  onEnableChange,
  isOperate,
}: {
  filterKeys?: string[];
  extraColumns?: ExtraTableColumn<CommonRecord>[];
  onEdit: (id: string, extraParams?: EditExtraParams) => void;
  onDelete: (id: string, extraParams?: EditExtraParams) => void;
  onEnableChange: (id: string, enable: boolean) => Promise<void>;
  isOperate?: boolean;
}) => {
  const basicColumns: TableColumnType<CommonRecord>[] = [
    {
      title: '策略名称',
      key: 'strategyName',
    },
    {
      title: '策略编号',
      key: 'strategyNo',
    },
    {
      title: '优先级',
      key: 'strategyOrder',
    },
    {
      title: '生效时间',
      key: 'effectiveTime',
      width: 300,
      render: (_, record) => {
        const { startEffectiveTime, endEffectiveTime, validityStatus } = record;

        return (
          <Flex align="center" justify="space-between">
            <Typography.Text ellipsis>
              {startEffectiveTime}-{endEffectiveTime}
            </Typography.Text>
            {validityStatus === ValidityStatusEnum['未开始'] ? (
              <Tag>未开始</Tag>
            ) : null}
            {validityStatus === ValidityStatusEnum['生效中'] ? (
              <Tag color="success">生效中</Tag>
            ) : null}
            {validityStatus === ValidityStatusEnum['已失效'] ? (
              <Tag color="red">已失效</Tag>
            ) : null}
          </Flex>
        );
      },
    },
    {
      title: '启用状态',
      key: 'enable',
      render: (enable, record) => (
        <Switch
          disabled={!isOperate}
          value={!!enable}
          onChange={(checked) => onEnableChange(record.id, checked)}
        />
      ),
    },
    {
      width: 'middleTime',
      title: '创建时间',
      key: 'gmtCreate',
    },
    {
      title: '创建人',
      key: 'createUserName',
    },
    {
      width: 'middleTime',
      title: '更新时间',
      key: 'gmtModified',
    },
    {
      width: 'action',
      title: '操作',
      key: 'opts',
      fixed: 'right',
      render: (_, record) => {
        const extraParams = {
          intelligenceWarehouseType:
            record?.intelligenceWarehouseType as number,
        };
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link
                    onClick={() => onEdit(record.id, extraParams)}
                  >
                    编辑
                  </Typography.Link>
                ),
                key: '编辑',
                show: !!isOperate,
              },
              {
                label: (
                  <Typography.Link
                    onClick={() => onDelete(record.id, extraParams)}
                  >
                    删除
                  </Typography.Link>
                ),
                key: '删除',
                show: !!isOperate,
              },
            ]}
          />
        );
      },
    },
  ];

  if (extraColumns?.length) {
    extraColumns.forEach((item) => {
      const { index, content } = item;
      basicColumns.splice(index, 0, content);
    });
  }

  return basicColumns.filter((item) => !filterKeys?.includes(item.key));
};
