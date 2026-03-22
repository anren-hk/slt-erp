import {
  Typography,
  type TableColumnType,
  TableOperationGroup,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicTagListIgnoreTenantQuery,
  BasicTagType,
  iacTenantQueryName,
  userLikeName,
  type OmsCommissionDrawListPageDTO,
} from '@slt/services';

export const getColumns = ({
  handleCheckDetails,
}: {
  handleCheckDetails: (record: OmsCommissionDrawListPageDTO) => void;
}) => {
  const columns: TableColumnType<OmsCommissionDrawListPageDTO>[] = [
    {
      key: 'tenantName',
      title: '客户名称',
    },
    {
      key: 'loginName',
      title: '账号名',
    },
    {
      key: 'tenantId',
      title: '租户id',
    },
    {
      key: 'role',
      title: '默认身份',
    },
    {
      key: 'contactUser',
      title: '联系人',
    },
    {
      key: 'registerMobile',
      title: '注册手机号',
    },
    {
      key: 'tenantTag',
      title: '客户标签',
    },
    {
      key: 'businessManagerUser',
      title: '商务经理',
    },
    {
      key: 'businessSpecialistUser',
      title: '商务专员',
    },
    {
      key: 'commissionDrawAmount',
      title: '抽佣总额',
    },
    {
      key: 'action',
      title: '操作',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link onClick={() => handleCheckDetails(record)}>
                    查看抽佣明细
                  </Typography.Link>
                ),
                key: 'check',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
  return columns;
};

export const getSearchColumns = () => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'apiSelect',
      key: 'customer',
      formItemProps: {
        name: 'customer',
        label: '客户',
      },
      fieldProps: {
        placeholder: '请输入',
        labelInValue: true,
        request: iacTenantQueryName,
      },
    },
    {
      type: 'input',
      key: 'loginName',
      formItemProps: {
        name: 'loginName',
        label: '账号名',
      },
      fieldProps: {
        placeholder: '请输入',
      },
    },
    {
      type: 'input',
      key: 'registerMobile',
      formItemProps: {
        name: 'registerMobile',
        label: '手机号',
      },
      fieldProps: {
        placeholder: '请输入',
      },
    },
    {
      type: 'rangePicker',
      key: 'createTime',
      formItemProps: {
        name: 'createTime',
        label: '时间',
      },
      fieldProps: {
        placeholder: '请选择',
        showTime: false,
        fieldNames: {
          start: 'createTimeStart',
          end: 'createTimeEnd',
        },
        startFormat: 'YYYY-MM-DD 00:00:00',
        endFormat: 'YYYY-MM-DD 23:59:59',
      },
    },
    {
      type: 'apiSelect',
      key: 'tenantTags',
      formItemProps: {
        name: 'tenantTags',
        label: '客户标签',
      },
      fieldProps: {
        placeholder: '请选择',
        labelInValue: true,
        mode: 'multiple',
        searchKey: 'tagName',
        params: { tagType: BasicTagType['租户标签'] },
        request: basicTagListIgnoreTenantQuery,
      },
    },
    {
      type: 'apiSelect',
      key: 'businessManagers',
      formItemProps: {
        name: 'businessManagers',
        label: '商务经理',
      },
      fieldProps: {
        placeholder: '请选择',
        labelInValue: true,
        mode: 'multiple',
        request: userLikeName,
      },
    },
    {
      type: 'apiSelect',
      key: 'businessSpecialists',
      formItemProps: {
        name: 'businessSpecialists',
        label: '商务专员',
      },
      fieldProps: {
        placeholder: '请选择',
        labelInValue: true,
        mode: 'multiple',
        request: userLikeName,
      },
    },
    {
      type: 'input',
      key: 'tenantId',
      formItemProps: {
        name: 'tenantId',
        label: '租户id',
      },
      fieldProps: {
        placeholder: '请输入',
      },
    },
  ];
  return searchColumns;
};
