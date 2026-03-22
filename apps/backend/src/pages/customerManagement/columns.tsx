import {
  ColumnWidth,
  msgError,
  TableOperationGroup,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { enumTransformArray } from '@slt/base-utils';
import {
  OperationLogModal,
  type BizTableColumnType,
  type QueryFormListItem,
} from '@slt/biz-ui';
import type { BossCustomerManagePageVO, CustomerTagVO } from '@slt/services';
import {
  basicTagListIgnoreTenantQuery,
  BasicTagType,
  customerManageFreeLoginCheck,
  userLikeName,
} from '@slt/services';
import {
  BooleanNumberEnum,
  enumToOptions,
  PLACEHOLDER,
  SystemLogType,
  UserType,
  VerificationTypeEnum,
} from '@slt/utils';
import { AddOrEditCustomerModal } from './components/addOrEditCustomerModal/AddOrEditCustomerModal';
import { ResetPasswordModal } from './components/resetPasswordModal/ResetPasswordModal';
import {
  IsTestAccount,
  RegisterPortEnum,
  RegisterSourceEnum,
  registerTimePresets,
  VerificationStatusEnum,
} from './constants';
import PasswordFreeLoginModal from './components/passwordFreeLoginModal';
import EditRegisterPhoneModal from './components/editRegisterPhoneModal';
import { routerMap } from '@/router/routerMap';
import { net } from '@slt/net';
import { BusinessSettingsModal } from './components/BusinessSettingsModal';
import { ChargeCommissionSetModal } from './components/chargeCommissionSetModal/ChargeCommissionSetModal';

export const getColumns = ({
  reload,
  onToDetail,
}: {
  reload: () => void;
  onToDetail: (record: BossCustomerManagePageVO) => void;
}): Array<BizTableColumnType<BossCustomerManagePageVO>> => {
  return [
    {
      title: '账号名',
      key: 'loginName',
      render: (_, record) => (
        <Typography.Link onClick={() => onToDetail(record)}>
          {record?.loginName}
        </Typography.Link>
      ),
    },
    {
      title: '租户id',
      key: 'id',
    },
    {
      title: '公司名称',
      key: 'tenantName',
    },
    {
      title: '默认身份',
      key: 'registerType',
      render: (value) => UserType[value],
    },
    {
      title: '联系人',
      key: 'contacts',
    },
    {
      title: '注册手机号',
      key: 'mobile',
    },
    {
      title: '账号状态',
      key: 'enable',
      render: (enable) => {
        return enable ? '启用' : '停用';
      },
    },
    {
      title: '是否测试账号',
      key: 'test',
      render: (isTest) => {
        return isTest ? '是' : '否';
      },
    },
    {
      title: '金融服务',
      key: 'openFinance',
      render: (openFinance) => {
        return openFinance ? '开启' : '关闭';
      },
    },
    {
      title: '金融产品',
      key: 'financeProductList',
    },
    {
      title: '是否设置抽佣规则',
      key: 'commissionDraw',
      width: 110,
      render: (isTest) => {
        return isTest ? '是' : '否';
      },
    },
    {
      title: '商务经理',
      key: 'businessManagerUserName',
    },
    {
      title: '商务专员',
      key: 'businessSpecialistUserName',
    },
    {
      title: '产品运营',
      key: 'productOperationsUserName',
    },
    {
      title: '技术支持',
      key: 'technicalSupportUserName',
    },
    {
      title: '认证状态',
      key: 'verificationStatus',
      render: (value) => VerificationStatusEnum[value],
    },
    {
      title: '认证类型',
      key: 'verificationTypeList',
      render: (values: number[]) => {
        return (
          <Typography.Text ellipsis>
            {values?.length > 0
              ? values.map((item) => VerificationTypeEnum[item]).join('、')
              : PLACEHOLDER}
          </Typography.Text>
        );
      },
    },
    {
      title: '平台标签',
      key: 'platformTagUnionList',
      render: (platformTagUnionList?: Array<CustomerTagVO>) => {
        const tagNames = platformTagUnionList?.map((item) => item.tagName);
        return (
          <Typography.Text ellipsis>
            {tagNames?.length ? tagNames.join('、') : PLACEHOLDER}
          </Typography.Text>
        );
      },
    },
    {
      title: '客户标签',
      key: 'tenantTagUnionList',
      render: (tenantTagUnionList?: Array<CustomerTagVO>) => {
        const tagNames = tenantTagUnionList?.map((item) => item.tagName);
        return (
          <Typography.Text ellipsis>
            {tagNames?.length ? tagNames.join('、') : PLACEHOLDER}
          </Typography.Text>
        );
      },
    },
    {
      title: '注册时间',
      key: 'gmtCreate',
      width: ColumnWidth.Time,
    },
    {
      title: '邀请人',
      key: 'inviteTenantName',
    },
    {
      title: '用户来源',
      key: 'registerSource',
      render: (value) => RegisterSourceEnum[value],
    },
    {
      title: '注册端口',
      key: 'registerPort',
      render: (value) => RegisterPortEnum[value],
    },
    {
      title: '操作',
      key: 'opts',
      fixed: 'right',
      width: ColumnWidth.Action,
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddOrEditCustomerModal
                    type="edit"
                    modalTitle="修改基础信息"
                    record={record}
                    reload={reload}
                  >
                    <Typography.Link>修改</Typography.Link>
                  </AddOrEditCustomerModal>
                ),
                key: '修改',
                show: true,
                authId: '276',
              },
              {
                label: (
                  <PasswordFreeLoginModal reload={reload}>
                    {(onClick) => {
                      return record?.allowFreeLogin ? (
                        <Typography.Link
                          onClick={() => {
                            net
                              .fetch(
                                customerManageFreeLoginCheck({
                                  erpTenantId: record?.id,
                                }),
                              )
                              .then((res) => {
                                const { data } = res;
                                if (data) {
                                  window.open(
                                    `https://${data.erpUrl}/freeLogin?applyId=${data.applyId}&erpTenantId=${record?.id}`,
                                    '_blank',
                                  );
                                  setTimeout(() => {
                                    reload?.();
                                  }, 1500);
                                }
                              });
                          }}
                        >
                          免密登录
                        </Typography.Link>
                      ) : (
                        <Typography.Link
                          onClick={() => {
                            if (record?.allowApplyFreeLogin) {
                              onClick(record?.id);
                            } else {
                              msgError(
                                `已申请过，正在等待【${record?.freeLoginCheckUserName}】同意`,
                              );
                            }
                          }}
                        >
                          申请免密登录
                        </Typography.Link>
                      );
                    }}
                  </PasswordFreeLoginModal>
                ),
                key: '免密登录',
                show: true,
                authId: '2199',
              },
              {
                label: <ResetPasswordModal record={record} />,
                key: '重置密码',
                show: true,
                authId: '277',
              },
              {
                label: <BusinessSettingsModal tenantId={record.id} />,
                key: '业务设置',
                show: true,
                authId: '2316',
              },
              {
                label: (
                  <ChargeCommissionSetModal record={record} reload={reload} />
                ),
                key: '抽佣设置',
                show: true,
                authId: '2321',
              },
              {
                label: (
                  <EditRegisterPhoneModal reload={reload}>
                    {(onClick) => {
                      return (
                        <Typography.Link
                          onClick={() => {
                            onClick(record?.id, record?.mobile);
                          }}
                        >
                          修改注册手机号
                        </Typography.Link>
                      );
                    }}
                  </EditRegisterPhoneModal>
                ),
                key: '修改注册手机号',
                show: true,
                authId: '2200',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.customerManagement.name}
                    searchSource={SystemLogType.BACKEND}
                    id={record.id}
                    tableId="1736304199"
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
};

export const searchColumns: Array<QueryFormListItem> = [
  {
    type: 'input',
    formItemProps: {
      label: '账号名',
      name: 'loginName',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '账号状态',
      name: 'enable',
    },
    fieldProps: {
      placeholder: '请选择',
      options: [
        { label: '启用', value: 1 },
        { label: '停用', value: 0 },
      ],
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '公司名称',
      name: 'tenantName',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '租户id',
      name: 'tenantIdLike',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '是否设置抽佣规则',
      name: 'commissionDraw',
    },
    fieldProps: {
      placeholder: '请选择',
      options: enumToOptions(BooleanNumberEnum),
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '商务经理',
      name: 'businessManagerUserIds',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      request: userLikeName,
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '商务专员',
      name: 'businessSpecialistUserIds',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      request: userLikeName,
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '技术支持',
      name: 'technicalSupportUserIds',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      request: userLikeName,
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '注册手机号',
      name: 'mobile',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '联系人',
      name: 'contacts',
    },
    fieldProps: {
      placeholder: '请输入',
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '认证状态',
      name: 'verificationStatues',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      options: enumTransformArray(VerificationStatusEnum),
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '认证类型',
      name: 'verificationTypeList',
    },
    fieldProps: {
      allowClear: true,
      maxTagCount: 'responsive',
      placeholder: '请选择',
      mode: 'multiple',
      options: enumTransformArray(VerificationTypeEnum),
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '平台标签',
      name: 'platformTagIdList',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      searchKey: 'tagName',
      request: (params: CommonRecord) =>
        basicTagListIgnoreTenantQuery({
          ...params,
          tagType: BasicTagType['平台标签'],
        }),
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '客户标签',
      name: 'tenantTagIdList',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      searchKey: 'tagName',
      request: (params: CommonRecord) =>
        basicTagListIgnoreTenantQuery({
          ...params,
          tagType: BasicTagType['租户标签'],
        }),
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '产品运营',
      name: 'productOperationsUserIds',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      request: userLikeName,
    },
  },
  {
    type: 'rangePicker',
    formItemProps: {
      label: '注册时间',
      name: 'gmtCreate',
    },
    fieldProps: {
      showTime: true,
      allowClear: true,
      showRanges: false,
      ranges: registerTimePresets,
      fieldNames: {
        start: 'gmtCreateStart',
        end: 'gmtCreateEnd',
      },
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '用户来源',
      name: 'registerSources',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      options: enumTransformArray(RegisterSourceEnum),
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '注册端口',
      name: 'registerPorts',
    },
    fieldProps: {
      placeholder: '请选择',
      mode: 'multiple',
      options: enumTransformArray(RegisterPortEnum),
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '是否测试账号',
      name: 'test',
    },
    fieldProps: {
      placeholder: '请选择',
      allowClear: true,
      options: enumTransformArray(IsTestAccount).reverse(),
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '金融服务',
      name: 'openFinance',
    },
    fieldProps: {
      placeholder: '请选择',
      allowClear: true,
      options: [
        { label: '开启', value: true },
        { label: '关闭', value: false },
      ],
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '金融产品',
      name: 'financeProductCode',
    },
    fieldProps: {
      placeholder: '请选择',
      allowClear: true,
      options: [{ label: '易投流', value: 'EASYINVEST' }],
    },
  },
];
