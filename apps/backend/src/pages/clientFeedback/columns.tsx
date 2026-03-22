import {
  ColumnWidth,
  Flex,
  Image,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  bossDemandFeedbackDemandModuleSelect,
  type BossDemandFeedbackDTO,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';

export const clientFeedbackSearchColumns: QueryFormListItem[] = [
  {
    type: 'rangePicker',
    formItemProps: {
      label: '创建时间',
      name: 'gmtCreate',
    },
    fieldProps: {
      showTime: true,
      fieldNames: {
        start: 'startTime',
        end: 'endTime',
      },
    },
  },
  {
    type: 'input',
    formItemProps: { label: '需求描述', name: 'demandDescription' },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '需求模块',
      name: 'demandModule',
    },
    fieldProps: {
      placeholder: '请选择',
      params: {},
      request: bossDemandFeedbackDemandModuleSelect,
    },
  },
];

export const getColumns = () => {
  const columns: TableColumnType<BossDemandFeedbackDTO>[] = [
    {
      title: '需求模块',
      key: 'demandModuleName',
      width: ColumnWidth.Action,
      render: (_, record) => {
        const { demandModuleName = [] } = record;
        if (!demandModuleName.length) {
          return PLACEHOLDER;
        }

        const nameStr = demandModuleName.join('、');
        return (
          <Typography.Text ellipsis={{ tooltip: nameStr }}>
            {nameStr}
          </Typography.Text>
        );
      },
    },
    {
      title: '需求描述',
      key: 'demandDescription',
      width: ColumnWidth.Action,
      render: (text) => (
        <Typography.Text ellipsis={{ tooltip: text }}>{text}</Typography.Text>
      ),
    },
    {
      title: '附件',
      key: 'attachments',
      width: ColumnWidth.Action,
      render: (_, record) => {
        const { attachments = [] } = record;

        if (!attachments?.length) {
          return PLACEHOLDER;
        }

        return (
          <Flex gap={8}>
            <Image.PreviewGroup>
              {attachments.map((r, i) => (
                <Image key={i} width={48} height={48} src={r} />
              ))}
            </Image.PreviewGroup>
          </Flex>
        );
      },
    },
    { title: '反馈客户', key: 'tenantName' },
    { title: '联系人电话', key: 'mobile' },
    { title: '创建人', key: 'createUserName' },
    { title: '创建日期', key: 'gmtCreate', width: ColumnWidth.Time },
  ];

  return columns;
};
