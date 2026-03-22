import {
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  ColumnWidth,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  userLikeName,
  type ResponseCustomerAuthenticationAuditPage,
} from '@slt/services';
import {
  enumToOptions,
  SystemLogType,
  UserType,
  VerificationTypeEnum,
} from '@slt/utils';
import { AuthStatusEnum, AuthInfoTypeEnum, AuthStatusTableEnum } from '../type';
import { useMemo } from 'react';
import EditFormModal from '../components/EditFormModal';
import ViewFormModal from '../components/ViewFormModal';
import AuditFormModal from '../components/AuditFormModal';
import { routerMap } from '@/router/routerMap';

type UseColumnsParams = {
  type: AuthInfoTypeEnum;
  tableRef: React.RefObject<
    BizTableRef<ResponseCustomerAuthenticationAuditPage>
  >;
  handleToCustomerAuthDetail: (
    record: ResponseCustomerAuthenticationAuditPage,
  ) => void;
};

export const useColumns = (params: UseColumnsParams) => {
  const { type, tableRef, handleToCustomerAuthDetail } = params;

  const searchAllColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'select',
        key: 'authenticationTypeList',
        formItemProps: {
          label: '认证类型',
          name: 'authenticationTypeList',
        },
        fieldProps: {
          placeholder: '请选择认证类型',
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: enumToOptions(VerificationTypeEnum),
        },
      },
      {
        type: 'input',
        key: 'tenantName',
        formItemProps: {
          label: '公司名称',
          name: 'tenantName',
        },
        fieldProps: {
          placeholder: '请输入公司名称',
        },
      },
      {
        type: 'input',
        key: 'loginName',
        formItemProps: {
          label: '账号名',
          name: 'loginName',
        },
        fieldProps: {
          placeholder: '请输入账号名',
        },
      },
      {
        type: 'apiSelect',
        key: 'businessManagerUserIds',
        formItemProps: {
          label: '商务经理',
          name: 'businessManagerUserIds',
        },
        fieldProps: {
          manual: true,
          maxTagCount: 'responsive',
          allowClear: true,
          mode: 'multiple',
          request: userLikeName,
        },
      },
      {
        type: 'apiSelect',
        key: 'productOperationsUserIds',
        formItemProps: {
          label: '产品运营',
          name: 'productOperationsUserIds',
        },
        fieldProps: {
          manual: true,
          maxTagCount: 'responsive',
          allowClear: true,
          mode: 'multiple',
          request: userLikeName,
        },
      },
      {
        type: 'apiSelect',
        key: 'businessSpecialistUserIds',
        formItemProps: {
          label: '商务专员',
          name: 'businessSpecialistUserIds',
        },
        fieldProps: {
          manual: true,
          maxTagCount: 'responsive',
          allowClear: true,
          mode: 'multiple',
          request: userLikeName,
        },
      },
      {
        type: 'apiSelect',
        key: 'technicalSupportUserIds',
        formItemProps: {
          label: '技术支持',
          name: 'technicalSupportUserIds',
        },
        fieldProps: {
          manual: true,
          maxTagCount: 'responsive',
          allowClear: true,
          mode: 'multiple',
          request: userLikeName,
        },
      },
      {
        type: 'input',
        key: 'mobile',
        formItemProps: {
          label: '手机号',
          name: 'mobile',
        },
        fieldProps: {
          placeholder: '请输入手机号',
        },
      },
      {
        type: 'input',
        key: 'contacts',
        formItemProps: {
          label: '联系人',
          name: 'contacts',
        },
        fieldProps: {
          placeholder: '请输入联系人',
        },
      },
      {
        type: 'select',
        key: 'authenticationStatusList',
        formItemProps: {
          label: '认证状态',
          name: 'authenticationStatusList',
        },
        fieldProps: {
          placeholder: '请选择认证状态',
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: enumToOptions(AuthStatusEnum),
        },
      },
    ],
    [],
  );
  const searchColumns = useMemo(() => {
    if (type === AuthInfoTypeEnum.审核通过) {
      searchAllColumns.pop();
      return searchAllColumns;
    }
    return searchAllColumns;
  }, [type, searchAllColumns]);

  const tableColumns: TableColumnType<ResponseCustomerAuthenticationAuditPage>[] =
    [
      {
        width: ColumnWidth.Common,
        title: '账号名',
        key: 'loginName',
      },
      {
        width: ColumnWidth.Common,
        title: '认证类型',
        key: 'authenticationType',
        render: (text) => {
          return VerificationTypeEnum[text];
        },
      },
      {
        width: ColumnWidth.Common,
        title: '公司名称',
        key: 'tenantName',
        render: (text, record) => {
          return (
            <Typography.Link onClick={() => handleToCustomerAuthDetail(record)}>
              {text}
            </Typography.Link>
          );
        },
      },
      {
        width: ColumnWidth.Common,
        title: '默认身份',
        key: 'registerType',
        render: (value) => UserType[value],
      },
      {
        width: ColumnWidth.Common,
        title: '联系人',
        key: 'contacts',
      },
      {
        width: ColumnWidth.Common,
        title: '手机号',
        key: 'mobile',
      },
      {
        width: ColumnWidth.Common,
        title: '认证状态',
        key: 'authenticationStatus',
        render: (text) => {
          return AuthStatusTableEnum[text];
        },
      },
      {
        width: ColumnWidth.Common,
        title: '商务经理',
        key: 'businessManagerUserName',
      },
      {
        width: ColumnWidth.Common,
        title: '技术支持',
        key: 'technicalSupportUserName',
      },
      {
        width: ColumnWidth.Common,
        title: '产品运营',
        key: 'productOperationsUserName',
      },
      {
        width: ColumnWidth.Common,
        title: '商务专员',
        key: 'businessSpecialistUserName',
      },
      {
        width: ColumnWidth.Common,
        title: '认证信息',
        key: 'authInfo',
        render: (_, record) => {
          return <ViewFormModal record={record} />;
        },
      },
      {
        width: ColumnWidth.Time,
        title: '操作',
        key: 'action',
        fixed: 'right',
        render: (_, record) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: <AuditFormModal record={record} tableRef={tableRef} />,
                  key: 'audit',
                  show: type === AuthInfoTypeEnum.待处理,
                },
                {
                  label: <EditFormModal record={record} tableRef={tableRef} />,
                  key: 'edit',
                  show: true,
                },
                {
                  label: (
                    <OperationLogModal
                      operateModule={routerMap.customerAuth.name}
                      searchSource={SystemLogType.BACKEND}
                      id={record.id}
                      tableId="1736304150"
                    />
                  ),
                  key: 'log',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ];

  return {
    searchColumns,
    tableColumns,
  };
};
