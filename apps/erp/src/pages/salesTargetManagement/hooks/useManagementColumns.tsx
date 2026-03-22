import { routerMap } from '@/router/routerMap';
import {
  msgSuccess,
  TableOperationGroup,
  Tag,
  TypographyV2,
} from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import {
  OperationLogModal,
  type BizTableColumnType,
  type QueryFormListItem,
} from '@slt/biz-ui';
import type { StockSaleTargetListVO } from '@slt/services';
import { enumToOptions, PLACEHOLDER, SystemLogType } from '@slt/utils';
import {
  AssessmentDimensionEnumObj,
  AssessmentIndexEnumObj,
  AssessmentTimeMethodEnumObj,
  ExecuteStatusEnumObj,
} from '../types';
import { isNil } from 'lodash-es';
import { useOpenTab } from '@/hooks/useOpenTab';
import {
  getAssessIndexName,
  getAssessmentDimensionName,
  getAssessTypeName,
  getExecuteStatusTagColor,
} from '../utils';
import { authIdsMap } from '@/constants/authIds';

const { Link } = TypographyV2;

const searchColumns: QueryFormListItem[] = [
  {
    type: 'input',
    formItemProps: {
      label: '快速查询',
      name: 'targetName',
    },
    fieldProps: {
      placeholder: '请输入目标名称查询',
      allowClear: true,
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '执行状态',
      name: 'targetStatusList',
    },
    fieldProps: {
      maxTagCount: 'responsive',
      mode: 'multiple',
      options: enumToOptions(ExecuteStatusEnumObj),
    },
  },
  {
    type: 'collection',
    fieldProps: {
      nameOptions: [
        {
          type: 'rangePicker',
          fieldProps: {
            needMinDate: true,
            placeholder: '请选择考核时间范围',
            format: defaultDateFormat.day,
            allowClear: true,
            fieldNames: {
              start: 'assessStartTime',
              end: 'assessEndTime',
            },
            startFormat: defaultDateFormat.startTime,
            endFormat: defaultDateFormat.lastTime,
          },
          formItemProps: {
            label: '考核时间',
            name: 'timeRange',
          },
        },
        {
          type: 'rangePicker',
          fieldProps: {
            needMinDate: true,
            placeholder: '请选择修改时间范围',
            format: defaultDateFormat.day,
            allowClear: true,
            fieldNames: {
              start: 'modifyStartTime',
              end: 'modifyEndTime',
            },
            startFormat: defaultDateFormat.startTime,
            endFormat: defaultDateFormat.lastTime,
          },
          formItemProps: {
            label: '修改时间',
            name: 'updateTime',
          },
        },
        {
          type: 'rangePicker',
          fieldProps: {
            needMinDate: true,
            placeholder: '请选择创建时间范围',
            format: defaultDateFormat.day,
            allowClear: true,
            fieldNames: {
              start: 'createStartTime',
              end: 'createEndTime',
            },
            startFormat: defaultDateFormat.startTime,
            endFormat: defaultDateFormat.lastTime,
          },
          formItemProps: {
            label: '创建时间',
            name: 'createTime',
          },
        },
      ],
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '考核时间方式',
      name: 'assessTypeList',
    },
    fieldProps: {
      maxTagCount: 'responsive',
      mode: 'multiple',
      options: enumToOptions(AssessmentTimeMethodEnumObj),
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '考核维度',
      name: 'assessDimensionList',
    },
    fieldProps: {
      maxTagCount: 'responsive',
      mode: 'multiple',
      options: enumToOptions(AssessmentDimensionEnumObj),
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '考核指标',
      name: 'assessIndexList',
    },
    fieldProps: {
      options: enumToOptions(AssessmentIndexEnumObj),
    },
  },
];

export const useManagementColumns = () => {
  const { openTab } = useOpenTab();

  const handleToTargetSetting = (id: string) => {
    openTab(routerMap.salesTargetSettingView.route, {
      search: {
        salesTargetId: id,
      },
    });
  };

  const handleToTargetExecution = (id: string) => {
    openTab(routerMap.salesTargetExecution.route, {
      search: {
        targetExecutionId: id,
      },
    });
  };

  const handleEdit = (id: string) => {
    openTab(routerMap.salesTargetSettingEdit.route, {
      search: {
        salesTargetId: id,
      },
    });
  };

  const handleCopy = (id: string) => {
    // 点击后除开销售目标名称外，其余信息全复制,跳转到新增销售目标设置
    openTab(routerMap.salesTargetSettingAdd.route, {
      search: {
        salesTargetId: id,
      },
      tabSearch: {
        isCopy: true,
      },
    });
  };

  const tableColumns: BizTableColumnType<StockSaleTargetListVO>[] = [
    {
      width: 'action',
      title: '销售目标名称',
      key: 'targetName',
      render: (value, record) => {
        if (isNil(value)) {
          return PLACEHOLDER;
        }
        return (
          <Link
            onClick={() => handleToTargetSetting(record.id)}
            authId={{
              authId: authIdsMap.salesTargetManagement.detail,
              authType: 'text',
            }}
          >
            {value}
          </Link>
        );
      },
    },
    {
      width: 'common',
      title: '执行状态',
      key: 'targetStatus',
      render: (value: number) => {
        if (isNil(value)) {
          return PLACEHOLDER;
        }

        const tagInfo = getExecuteStatusTagColor(value);
        if (!tagInfo) {
          return PLACEHOLDER;
        }

        const { text, tagColor } = tagInfo;
        return <Tag color={tagColor}>{text}</Tag>;
      },
    },
    {
      width: 'common',
      title: '考核时间方式',
      key: 'assessType',
      render: (value: number) => {
        if (isNil(value)) {
          return PLACEHOLDER;
        }

        const text = getAssessTypeName(value);
        if (!text) {
          return PLACEHOLDER;
        }

        return text;
      },
    },
    {
      width: 'time',
      title: '开始时间',
      key: 'startTime',
    },
    {
      width: 'time',
      title: '结束时间',
      key: 'endTime',
    },
    {
      width: 'common',
      title: '考核指标',
      key: 'assessIndex',
      render: (value: number) => {
        if (isNil(value)) {
          return PLACEHOLDER;
        }

        const text = getAssessIndexName(value);
        if (!text) {
          return PLACEHOLDER;
        }

        return text;
      },
    },
    {
      width: 'common',
      title: '考核维度',
      key: 'assessDimension',
      render: (value: number) => {
        if (isNil(value)) {
          return PLACEHOLDER;
        }

        const text = getAssessmentDimensionName(value);
        if (!text) {
          return PLACEHOLDER;
        }

        return text;
      },
    },
    {
      width: 'common',
      title: '修改人',
      key: 'modifiedUserName',
    },
    {
      width: 'time',
      title: '修改时间',
      key: 'gmtModified',
    },
    {
      width: 'common',
      title: '创建人',
      key: 'createUserName',
    },
    {
      width: 'time',
      title: '创建时间',
      key: 'gmtCreate',
    },
  ];
  const actionColumns: BizTableColumnType<StockSaleTargetListVO> = {
    title: '操作',
    key: 'action',
    fixed: 'right',
    width: 'action',
    render: (_, record) => {
      return (
        <TableOperationGroup
          operationList={[
            {
              label: (
                <Link onClick={() => handleToTargetExecution(record.id)}>
                  目标执行情况
                </Link>
              ),
              key: 'targetExecute',
              show: true,
              authId: authIdsMap.salesTargetManagement.execution,
            },
            {
              label: <Link onClick={() => handleEdit(record.id)}>编辑</Link>,
              key: 'edit',
              show: true,
              authId: authIdsMap.salesTargetManagement.edit,
            },
            {
              label: <Link onClick={() => handleCopy(record.id)}>复制</Link>,
              key: 'copy',
              show: true,
              authId: authIdsMap.salesTargetManagement.add,
            },
            {
              label: (
                <OperationLogModal
                  id={record.id}
                  triggerText="日志"
                  operateModule={routerMap.salesTargetManagement.name}
                  searchSource={SystemLogType.ERP}
                  tableId="1742376667"
                />
              ),
              key: 'log',
              show: true,
            },
          ]}
        />
      );
    },
  };

  return {
    searchColumns,
    columns: [...tableColumns, actionColumns],
  };
};
