import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  ConfirmButton,
  Flex,
  Modal,
  msgInfo,
  msgSuccess,
  Switch,
  SysTooltip,
  TableOperationGroup,
  Tag,
  Typography,
} from '@slt/base-ui';
import { isNullOrUndefined } from '@slt/base-utils';
import {
  OperationLogModal,
  type BizTableColumnType,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import type { DistributorMerchantListDTO } from '@slt/services';
import {
  basicMerchantBaseInfoUpdateBillSynergy,
  basicTagListTenantTag,
  BasicTagType,
  basicMerchantBaseInfoUpdateBillStockSync,
  distributorDeleteSaleBill,
  distributorMerchantApplyCooperation,
  distributorMerchantEndCooperation,
  distributorMerchantUpdateCreditLimit,
  distributorMerchantUpdateLastProxyDelivery,
  distributorMerchantWithdrawApply,
  userLikeName,
} from '@slt/services';
import {
  CooperativeStatusEnum,
  CustomerType,
  DistributorLevelEnum,
  MerchantSourceTypeEnum,
  EnableNumberEnum,
  enumToOptions,
  SystemLogType,
  PLACEHOLDER,
} from '@slt/utils';
import { useCallback, useMemo, type RefObject } from 'react';
import CooperativeReviewModal from './components/cooperativeReviewModal/CooperativeReviewModal';
import { isNil } from 'lodash-es';
import { useTabSearchParams, useOpenTaxRate } from '@/store/system';
import SingleInviteDistributorModal from './components/SingleInviteDistributorModal/singleInviteDistributorModal';
import { authIdsMap } from '@/constants/authIds';

const { Link, Text } = Typography;

const CONTROL_CREDIT_TITLE =
  '开启控制信用额度，则可设置允许用户欠款的额度，关闭则客户可最大程度欠款（系统默认为9999999999）';
const CREDIT_STATUS_TITLE =
  '生效中才可使用信用额度或无限欠款，冻结状态仅支持预收或现款流转订单';

type DistributorMgmtType = {
  reload: () => void;
  tableRef: RefObject<BizTableRef<DistributorMerchantListDTO>>;
};

export const useDistributorMgmt = (props: DistributorMgmtType) => {
  const { reload } = props;
  const { openTab } = useOpenTab();
  const openTaxRate = useOpenTaxRate();

  const searchParams = useTabSearchParams();
  const queryKey = searchParams.get('queryKey');
  const initialValues = !isNil(queryKey) ? { quickQuery: queryKey } : {};

  const { mutate: mutateEndCooperation } = useMutation(
    distributorMerchantEndCooperation,
    {
      mutationOptions: {
        onSuccess: (data) => {
          if (data.success) {
            msgSuccess('操作成功');
            reload();
          }
        },
      },
    },
  );

  const { mutate: mutateWithdrawApply } = useMutation(
    distributorMerchantWithdrawApply,
    {
      mutationOptions: {
        onSuccess: (data) => {
          if (data.success) {
            msgSuccess('操作成功');
            reload();
          }
        },
      },
    },
  );
  const { mutate: mutateUpdateLastProxyDelivery } = useMutation(
    distributorMerchantUpdateLastProxyDelivery,
    {
      mutationOptions: {
        onSuccess: (data) => {
          if (data.success) {
            msgSuccess('操作成功');
            reload();
          }
        },
      },
    },
  );

  const { mutate: mutateApplyCooperation } = useMutation(
    distributorMerchantApplyCooperation,
    {
      mutationOptions: {
        onSuccess: (data) => {
          if (data.success) {
            msgSuccess('操作成功');
            reload();
          }
        },
      },
    },
  );

  const { mutate: mutateUpdateCreditLimit } = useMutation(
    distributorMerchantUpdateCreditLimit,
  );

  const { mutate: switchBillSynergyRunAsync } = useMutation(
    basicMerchantBaseInfoUpdateBillSynergy,
    {
      mutationOptions: {
        onSuccess: (res) => {
          if (res.success) {
            msgSuccess('操作成功');
            reload();
          }
        },
      },
    },
  );
  const { mutate: switchBillStockSyncRunAsync } = useMutation(
    basicMerchantBaseInfoUpdateBillStockSync,
    {
      mutationOptions: {
        onSuccess: (res) => {
          if (res.success) {
            msgSuccess('操作成功');
            reload();
          }
        },
      },
    },
  );
  const { mutate: deleteSaleBill } = useMutation(distributorDeleteSaleBill);

  /** 开启/关闭协同 */
  const handleSwitchBillSynergy = useCallback(
    (checked: boolean, id: string) => {
      const params = { id, billSynergy: checked };
      if (checked) {
        Modal.confirm({
          title: '单据协同',
          content:
            '开启后，可接收客户创建的财务协同单据（预收付款单/收付款单）',
          onOk: () => {
            return new Promise((resolve, reject) => {
              return switchBillSynergyRunAsync(params).then((res) => {
                if (res.success) {
                  resolve(true);
                } else {
                  reject(new Error('false'));
                }
              });
            });
          },
        });
      } else {
        void switchBillSynergyRunAsync(params);
      }
    },
    [switchBillSynergyRunAsync],
  );
  /** 开启/关闭库存同步*/
  const handleSwitchBillStockSync = useCallback(
    (checked: boolean, id: string) => {
      const params = { id, distributorStockSync: checked };
      if (checked) {
        Modal.confirm({
          title: '库存同步',
          content: '是否开启库存同步？',
          onOk: () => {
            return new Promise((resolve, reject) => {
              return switchBillStockSyncRunAsync(params).then((res) => {
                if (res.success) {
                  resolve(true);
                } else {
                  reject(new Error('false'));
                }
              });
            });
          },
        });
      } else {
        void switchBillStockSyncRunAsync(params);
      }
    },
    [switchBillStockSyncRunAsync],
  );
  const gotoEdit = useCallback(
    (id: string) => {
      openTab(routerMap.distributorEdit.route, {
        search: { id },
      });
    },
    [openTab],
  );

  const handleSwitchExpress = useCallback(
    (checked: boolean, record: DistributorMerchantListDTO) => {
      Modal.confirm({
        title: '确定开启极速推单吗?',
        content:
          '开启后,客户的商品编码不一致、供应商库存不足、客户商账户金额不足时,客户都可顺畅推单',
        onOk: async () => {
          const res = await mutateUpdateLastProxyDelivery({
            id: record.id,
            lastProxyDelivery: checked,
          });
          if (res.success) {
            msgSuccess('操作成功');
            reload();
          }
        },
      });
    },
    [mutateUpdateLastProxyDelivery, reload],
  );

  const handleSwitchCreditLimit = useCallback(
    (checked: boolean, record: DistributorMerchantListDTO) => {
      if (checked) {
        void mutateUpdateCreditLimit({
          id: record.id,
          controlCredit: checked,
        }).then((res) => {
          if (res.code === 200) {
            reload();
          }
        });
      } else {
        Modal.confirm({
          title: '提示',
          content:
            '关闭控制信用额度，则表示该分销商可最大程度欠款（系统默认为9999999999），确定关闭此控制？',
          onOk: async () => {
            const res = await mutateUpdateCreditLimit({
              id: record.id,
              controlCredit: checked,
            });
            if (res.code === 200) {
              reload();
            }
          },
        });
      }
    },
    [reload, mutateUpdateCreditLimit],
  );

  const gotoDelete = useCallback(
    (id: string) => {
      Modal.confirm({
        title: '提示',
        content: '是否确认删除该数据',
        onOk: async () => {
          return deleteSaleBill({
            id,
          }).then((res) => {
            if (res.success) {
              reload();
              msgSuccess('删除成功');
            }
          });
        },
      });
    },
    [reload, deleteSaleBill],
  );

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'input',
        key: 'quickQuery',
        formItemProps: {
          label: '快捷查询',
          name: 'quickQuery',
        },
        fieldProps: {
          placeholder: '请输入名称/编码/备注',
        },
      },
      // NOTE:客户管理这边把这个业务用途的查询和列表的字段隐藏 因为现在客户新增和编辑没有这个字段了，后续如果需要再打开
      // {
      //   type: 'select',
      //   key: 'businessPurposeList',
      //   fieldProps: {
      //     maxTagCount: 'responsive',
      //     mode: 'multiple',
      //     options: enumToOptions(DistributorBusinessPurposeEnum),
      //   },
      //   formItemProps: {
      //     label: '业务用途',
      //     name: 'businessPurposeList',
      //   },
      // },
      {
        type: 'select',
        key: 'merchantCustomerTypeList',
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: enumToOptions(CustomerType),
        },
        formItemProps: {
          label: '客户类型',
          name: 'merchantCustomerTypeList',
        },
      },
      {
        type: 'select',
        key: 'controlCredit',
        fieldProps: {
          placeholder: '请选择是否控制信用额度',
          options: [
            { label: '是', value: true },
            { label: '否', value: false },
          ],
        },
        formItemProps: {
          label: '控制信用额度',
          name: 'controlCredit',
        },
      },
      {
        type: 'select',
        key: 'creditEnable',
        fieldProps: {
          options: [
            { label: '生效中', value: true },
            { label: '已冻结', value: false },
          ],
        },
        formItemProps: {
          label: '信用可用状态',
          name: 'creditEnable',
        },
      },
      {
        type: 'select',
        key: 'cooperateStatusList',
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: enumToOptions(CooperativeStatusEnum),
        },
        formItemProps: {
          label: '分销合作状态',
          name: 'cooperateStatusList',
        },
      },
      {
        key: 'saleIdList',
        type: 'staffSelect',
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          request: userLikeName,
        },
        formItemProps: {
          label: '所属销售',
          name: 'saleIdList',
        },
      },
      {
        type: 'localSearchSelect',
        key: 'tagIdList',
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          fieldNames: { label: 'tagName', value: 'id' },
          request: () =>
            net.fetch(
              basicTagListTenantTag({ tagType: BasicTagType['客户标签'] }),
            ),
        },
        formItemProps: {
          label: '客户标签',
          name: 'tagIdList',
        },
      },
      {
        type: 'select',
        key: 'sourceList',
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: enumToOptions(MerchantSourceTypeEnum, [
            MerchantSourceTypeEnum.供应商邀请,
            MerchantSourceTypeEnum.物流创建,
          ]),
        },
        formItemProps: {
          label: '来源',
          name: 'sourceList',
        },
      },
      {
        type: 'select',
        key: 'enable',
        fieldProps: {
          options: enumToOptions(EnableNumberEnum),
        },
        formItemProps: {
          label: '状态',
          name: 'enable',
        },
      },
      {
        type: 'select',
        key: 'distributorLevelList',
        fieldProps: {
          maxTagCount: 'responsive',
          options: enumToOptions(DistributorLevelEnum),
          mode: 'multiple',
        },
        formItemProps: {
          label: '折扣等级',
          name: 'distributorLevelList',
        },
      },
      // {
      //   type: 'select',
      //   fieldProps: {
      //     options: enumToOptions(EnableBooleanEnum),
      //   },
      //   formItemProps: {
      //     label: '极速代发',
      //     name: 'lastProxyDelivery',
      //   },
      // },
      {
        type: 'input',
        key: 'remark',
        formItemProps: {
          label: '备注',
          name: 'remark',
        },
      },
      {
        type: 'select',
        key: 'billSynergy',
        formItemProps: {
          label: '是否财务协同',
          name: 'billSynergy',
        },
        fieldProps: {
          options: [
            { label: '是', value: true },
            { label: '否', value: false },
          ],
        },
      },
      {
        type: 'select',
        key: 'distributorStockSync',
        fieldProps: {
          options: [
            { label: '是', value: true },
            { label: '否', value: false },
          ],
        },
        formItemProps: {
          label: '允许同步库存',
          name: 'distributorStockSync',
        },
      },
    ];
  }, []);

  const tableColumns = useMemo(() => {
    const columns: BizTableColumnType<DistributorMerchantListDTO>[] = [
      {
        title: '客户名称',
        dataIndex: 'merchantCustomName',
        key: 'merchantCustomName',
        width: 180,
        sort: true,
        render: (_, record) => {
          const { merchantCustomName = PLACEHOLDER, billSynergy } =
            record?.merchantBaseInfo || {};

          return (
            <Flex align="center">
              {billSynergy ? <Tag color="blue">协同</Tag> : null}
              <Typography.Text ellipsis={{ tooltip: merchantCustomName }}>
                {merchantCustomName}
              </Typography.Text>
            </Flex>
          );
        },
      },
      {
        title: '客户类型',
        dataIndex: ['merchantBaseInfo', 'merchantCustomerTypeDesc'],
        key: 'merchantCustomerTypeDesc',
        sort: true,
        width: 120,
      },
      // NOTE:客户管理这边把这个业务用途的查询和列表的字段隐藏 因为现在客户新增和编辑没有这个字段了，后续如果需要再打开
      // {
      //   title: '业务用途',
      //   dataIndex: 'businessPurposeDesc',
      //   key: 'businessPurposeDesc',
      //   width: 120,
      //   render: (_, record) => {
      //     return record.cooperationDetailList
      //       ?.map((item) => item.businessPurposeDesc)
      //       .join(',');
      //   },
      // },
      {
        title: '关联线上账号',
        dataIndex: 'distributorTenantName',
        key: 'distributorTenantName',
        width: 120,
        sort: true,
      },
      {
        dataIndex: 'billSynergyDesc',
        key: 'billSynergyDesc',
        width: 120,
        titleRender: () => (
          <SysTooltip title="关联线上账号并开启财务协同后，则接受合作客户推送的财务协同单据（单据包含：预收预付款单/收付款单），自己审核单据即可">
            财务协同
          </SysTooltip>
        ),
        title: '财务协同',
        render: (_, record) => {
          const { merchantBaseInfo, cooperateStatus } = record;
          if (cooperateStatus === CooperativeStatusEnum['已合作']) {
            return (
              <Switch
                value={!!merchantBaseInfo?.billSynergy}
                onChange={(val) => {
                  if (
                    cooperateStatus === CooperativeStatusEnum['已合作'] &&
                    !val
                  ) {
                    msgInfo('已合作状态不允许关闭财务协同');
                    return;
                  }

                  handleSwitchBillSynergy(val, merchantBaseInfo?.id);
                }}
              />
            );
          }

          return PLACEHOLDER;
        },
      },
      {
        dataIndex: 'distributorStockSyncDesc',
        key: 'distributorStockSyncDesc',
        width: 120,
        title: '允许库存同步',
        render: (_, record) => {
          const {
            distributorStockSync,
            cooperateStatus,
            merchantBaseInfo,
            id,
          } = record;
          if (
            cooperateStatus === CooperativeStatusEnum['已合作'] &&
            merchantBaseInfo?.merchantCustomerType === 3
          ) {
            return (
              <Switch
                value={distributorStockSync}
                onChange={(val) => handleSwitchBillStockSync(val, id)}
              />
            );
          }

          return PLACEHOLDER;
        },
      },
      {
        title: '分销合作状态',
        key: 'cooperateStatusDesc',
        dataIndex: 'cooperateStatusDesc',
        width: 120,
        sort: true,
      },
      {
        title: '客户编码',
        key: 'merchantNo',
        dataIndex: 'merchantNo',
        width: 120,
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.merchantNo ?? '-';
        },
      },
      {
        title: '折扣等级',
        key: 'distributorLevel',
        dataIndex: 'distributorLevel',
        width: 120,
        sort: true,
        render: (_: string, record: DistributorMerchantListDTO) => {
          const { distributorLevel } = record.merchantBaseInfo || {};
          return distributorLevel ? `${distributorLevel}级` : '';
        },
      },
      ...(openTaxRate
        ? [
            {
              title: '销售税率(%)',
              key: 'tax',
              dataIndex: 'tax',
              width: 120,
              sort: true,
              render: (_: string, record: DistributorMerchantListDTO) => {
                const { tax = PLACEHOLDER } = record.merchantBaseInfo || {};
                return tax;
              },
            },
          ]
        : []),
      {
        title: '来源',
        key: 'sourceDesc',
        dataIndex: 'sourceDesc',
        width: 120,
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.sourceDesc ?? '-';
        },
      },
      {
        title: '预收款',
        key: 'totalAdvanceAmount',
        dataIndex: 'totalAdvanceAmount',
        width: 120,
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.totalAdvanceAmount ?? '-';
        },
      },
      {
        title: '应收账款',
        key: 'receivableAmount',
        dataIndex: 'receivableAmount',
        width: 120,
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.receivableAmount ?? '-';
        },
      },
      {
        key: 'usableCreditAmount',
        dataIndex: 'usableCreditAmount',
        width: 120,
        sort: true,
        titleRender: () => (
          <SysTooltip title="可用额度=总信用额度-应收账款-占用额度">
            可用额度
          </SysTooltip>
        ),
        title: '可用额度',
        render: (_, record) => {
          return (
            <Text>{record?.merchantBaseInfo?.usableCreditAmount ?? ''}</Text>
          );
        },
      },
      {
        key: 'remainCreditAmount',
        dataIndex: 'remainCreditAmount',
        width: 120,
        titleRender: () => (
          <SysTooltip title="信用余额=总信用额度-应收账款">信用余额</SysTooltip>
        ),
        title: '信用余额',
        sort: true,
        render: (_, record) => {
          return (
            <Text>{record?.merchantBaseInfo?.remainCreditAmount ?? ''}</Text>
          );
        },
      },
      {
        title: '总信用额度',
        key: 'totalCreditLimit',
        dataIndex: 'totalCreditLimit',
        width: 120,
        sort: true,
        render: (_, record) => {
          return (
            <Text>{record?.merchantBaseInfo?.totalCreditLimit ?? ''}</Text>
          );
        },
      },
      {
        title: '信用可用状态',
        key: 'creditEnableDesc',
        dataIndex: 'creditEnableDesc',
        sort: true,
        titleRender: (text) => (
          <SysTooltip title={CREDIT_STATUS_TITLE}>
            <Text>{text}</Text>
          </SysTooltip>
        ),
        width: 120,
        render: (_, { merchantBaseInfo }) => {
          if (isNullOrUndefined(merchantBaseInfo?.creditEnable)) {
            return <Text>-</Text>;
          }
          return (
            <Text>{merchantBaseInfo.creditEnable ? '生效中' : '已冻结'}</Text>
          );
        },
      },
      {
        title: '控制信用额度',
        key: 'controlCreditDesc',
        dataIndex: 'controlCreditDesc',
        sort: true,
        titleRender: (text) => (
          <SysTooltip title={CONTROL_CREDIT_TITLE}>
            <Text>{text}</Text>
          </SysTooltip>
        ),
        width: 120,
        render: (_, record) => {
          return (
            <Switch
              enableAuthId="705"
              disuseAuthId="705"
              checked={Boolean(record.merchantBaseInfo?.controlCredit)}
              onChange={(checked) => handleSwitchCreditLimit(checked, record)}
            />
          );
        },
      },
      {
        title: '客户标签',
        key: 'customerTags',
        dataIndex: 'customerTags',
        width: 120,
        render: (_, record) => {
          return record.tagList?.map((item) => item.tagName).join(',') ?? '-';
        },
      },
      {
        title: '所属销售',
        key: 'saleName',
        dataIndex: 'saleName',
        width: 120,
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.saleName ?? '-';
        },
      },
      // {
      //   title: '极速代发',
      //   key: 'lastProxyDelivery',
      //   dataIndex: 'lastProxyDelivery',
      //   width: 100,
      //   render: (_, record) => {
      //     const { distributorTenantName, lastProxyDelivery } = record;
      //     return distributorTenantName ? (
      //       <Switch
      //         checked={lastProxyDelivery}
      //         onChange={(e) => handleSwitchExpress(e, record)}
      //       />
      //     ) : null;
      //   },
      // },
      {
        title: '启用状态',
        key: 'enableDesc',
        dataIndex: 'enableDesc',
        width: 120,
        sort: true,
        render: (_, { merchantBaseInfo }) => {
          if (isNil(merchantBaseInfo?.enable)) {
            return <Text>-</Text>;
          }
          return merchantBaseInfo?.enable ? '启用' : '停用';
        },
      },
      {
        title: '备注',
        key: 'remark',
        dataIndex: 'remark',
        width: 120,
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.remark ?? '-';
        },
      },
      {
        title: '操作',
        key: 'action',
        width: 'action',
        fixed: 'right',
        render: (_, record) => (
          <TableOperationGroup
            operationList={[
              {
                label: <Link onClick={() => gotoEdit(record.id)}>编辑</Link>,
                authId: authIdsMap.distributorMgmt.edit,
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <SingleInviteDistributorModal
                    id={record.id}
                    trigger={<Link>邀请客户</Link>}
                  />
                ),
                authId: authIdsMap.distributorMgmt.inviteDistributor,
                key: 'inviteDistributor',
                show: record.distributorTenantName === '',
              },
              {
                label: (
                  <CooperativeReviewModal
                    id={record.id}
                    reload={reload}
                    record={record}
                  />
                ),
                key: 'review',
                show:
                  record.cooperateStatus === CooperativeStatusEnum['待审核'],
              },
              {
                label: (
                  <ConfirmButton
                    modalProps={{
                      title: '终止分销合作',
                      content: '终止后,客户无法再推单给您,也无法选品',
                      onOk: () => {
                        mutateEndCooperation(record.id);
                      },
                    }}
                  >
                    {(onClick) => <Link onClick={onClick}>终止合作</Link>}
                  </ConfirmButton>
                ),
                authId: authIdsMap.distributorMgmt.stopCooperation,
                key: 'stop',
                show:
                  record.cooperateStatus === CooperativeStatusEnum['已合作'],
              },
              {
                label: (
                  <ConfirmButton
                    modalProps={{
                      title: '撤回合作申请',
                      content: '确定撤回合作申请吗?',
                      onOk: () => {
                        mutateWithdrawApply(record.id);
                      },
                    }}
                  >
                    {(onClick) => <Link onClick={onClick}>撤回</Link>}
                  </ConfirmButton>
                ),
                authId: authIdsMap.distributorMgmt.recall,
                key: 'recall',
                show:
                  record.cooperateStatus === CooperativeStatusEnum['待授权'],
              },
              {
                label: (
                  <ConfirmButton
                    modalProps={{
                      title: '重新申请合作',
                      content: '确定向客户重新申请分销合作吗?',
                      onOk: () => {
                        mutateApplyCooperation(record.id);
                      },
                    }}
                  >
                    {(onClick) => <Link onClick={onClick}>申请合作</Link>}
                  </ConfirmButton>
                ),
                authId: authIdsMap.distributorMgmt.applyCooperation,
                key: 'recall',
                //未合作且已关联账号展示 申请合作按钮
                show:
                  record.cooperateStatus === CooperativeStatusEnum['未合作'] &&
                  !!record.distributorTenantName,
              },
              {
                label: <Link onClick={() => gotoDelete(record.id)}>删除</Link>,
                key: 'del',
                show: true,
                authId: authIdsMap.distributorMgmt.delete,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.distributorMgmt.name}
                    searchSource={SystemLogType.ERP}
                    id={record?.merchantBaseInfo?.id ?? ''}
                    tableId="1736304246"
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        ),
      },
    ];

    return columns;
  }, [
    gotoEdit,
    handleSwitchExpress,
    mutateApplyCooperation,
    mutateEndCooperation,
    mutateWithdrawApply,
    handleSwitchBillStockSync,
    gotoDelete,
    handleSwitchCreditLimit,
    reload,
    handleSwitchBillSynergy,
  ]);

  return {
    initialValues,
    searchColumns,
    tableColumns,
  };
};
