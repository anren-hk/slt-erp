import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  ColumnWidth,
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
import type {
  BizTableColumnType,
  BizTableRef,
  QueryFormListItem,
} from '@slt/biz-ui';
import { ApplyCooperationModal, OperationLogModal } from '@slt/biz-ui';
import { net } from '@slt/net';
import { useMutation, useQuery } from '@slt/net-query';
import type { SupplierMerchantListDTO } from '@slt/services';
import {
  basicMerchantBaseInfoUpdateBillSynergy,
  basicSupplierMerchantApplyCooperation,
  basicSupplierMerchantApplyDeleteSaleBill,
  basicTagListTenantTag,
  BasicTagType,
  purchaseConfigQueryService,
  supplierMerchantEndCooperation,
  supplierMerchantWithdrawApply,
  userLikeName,
} from '@slt/services';
import {
  CooperativeStatusEnum,
  EnableNumberEnum,
  enumToOptions,
  PLACEHOLDER,
  SupplierBusinessPurposeEnum,
  MerchantSourceTypeEnum,
  SystemLogType,
  TenantQueryNamePrintingType,
  windowOpen,
} from '@slt/utils';
import { useCallback, useMemo, type RefObject } from 'react';
import CooperativeReviewModal from './components/cooperativeReviewModal/CooperativeReviewModal';
import InviteRegistration from './components/InviteRegistration/InviteRegistration';
import SingleInviteSupplyModal from './components/SingleInviteSupplyModal/singleInviteSupplyModal';
import { useOpenTaxRate } from '@/store/system';
import { authIdsMap } from '@/constants/authIds';

const { Link } = Typography;
type SupplierMgmtType = {
  reload: () => void;
  tableRef: RefObject<BizTableRef<SupplierMerchantListDTO>>;
};

export const useSupplierMgmt = (props: SupplierMgmtType) => {
  const { reload } = props;
  const { openTab } = useOpenTab();
  const openTaxRate = useOpenTaxRate();

  const { data: purchaseData } = useQuery(purchaseConfigQueryService());

  const { mutate: mutateEndCooperation } = useMutation(
    supplierMerchantEndCooperation,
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
    supplierMerchantWithdrawApply,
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

  const { mutate: applyDeleteSaleBill } = useMutation(
    basicSupplierMerchantApplyDeleteSaleBill,
  );

  const merchantSupplierTypeListOptions = useMemo(() => {
    if (purchaseData?.printCoordination) {
      return enumToOptions(TenantQueryNamePrintingType, [2]);
    }
    return enumToOptions(TenantQueryNamePrintingType, [2, 3]);
  }, [purchaseData?.printCoordination]);

  /** 开启/关闭协同 */
  const handleSwitchBillSynergy = useCallback(
    (checked: boolean, id: string) => {
      const params = { id, billSynergy: checked };
      if (checked) {
        Modal.confirm({
          title: '单据协同',
          content:
            '开启后，可接收供应商创建的财务协同单据（预收付款单/收付款单）',
          onOk: () => {
            return new Promise((resolve, reject) => {
              return switchBillSynergyRunAsync(params).then((res) => {
                if (res.success) {
                  resolve(true);
                } else {
                  reject(new Error('操作失败'));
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

  const gotoEdit = useCallback(
    (id: string) => {
      openTab(routerMap.supplierEdit.route, {
        search: { id },
      });
    },
    [openTab],
  );

  const goToMall = useCallback((id: string) => {
    windowOpen({
      route: routerMap.supplierDistributionMall.route,
      params: { id, source: '2' },
    });
  }, []);

  const gotoDelete = useCallback(
    (id: string) => {
      Modal.confirm({
        title: '提示',
        content: '是否确认删除该数据',
        onOk: () => {
          void applyDeleteSaleBill({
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
    [reload, applyDeleteSaleBill],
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
      {
        type: 'select',
        key: 'businessPurposeList',
        fieldProps: {
          maxTagCount: 'responsive',
          options: enumToOptions(SupplierBusinessPurposeEnum),
          mode: 'multiple',
        },
        formItemProps: {
          label: '业务用途',
          name: 'businessPurposeList',
        },
      },
      {
        type: 'select',
        key: 'merchantSupplierTypeList',
        fieldProps: {
          maxTagCount: 'responsive',
          options: merchantSupplierTypeListOptions,
          mode: 'multiple',
        },
        formItemProps: {
          label: '供应商类型',
          name: 'merchantSupplierTypeList',
        },
      },
      {
        type: 'select',
        key: 'cooperateStatusList',
        fieldProps: {
          maxTagCount: 'responsive',
          options: enumToOptions(CooperativeStatusEnum),
          mode: 'multiple',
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
          request: userLikeName,
          mode: 'multiple',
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
              basicTagListTenantTag({ tagType: BasicTagType['供应商标签'] }),
            ),
        },
        formItemProps: {
          label: '供应商标签',
          name: 'tagIdList',
        },
      },
      {
        type: 'select',
        key: 'sourceList',
        fieldProps: {
          maxTagCount: 'responsive',
          options: enumToOptions(MerchantSourceTypeEnum, [
            MerchantSourceTypeEnum.客户邀请,
            MerchantSourceTypeEnum.店铺创建,
          ]),
          mode: 'multiple',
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
    ];
  }, [merchantSupplierTypeListOptions]);

  const tableColumns = useMemo(() => {
    const columns: BizTableColumnType<SupplierMerchantListDTO>[] = [
      {
        title: '供应商名称',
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
        width: ColumnWidth.Remark,
        title: '供应商类型',
        dataIndex: 'merchantSupplierTypeDesc',
        key: 'merchantSupplierTypeDesc',
        sort: true,
        render: (_, record) => {
          const { merchantSupplierTypeDesc } = record.merchantBaseInfo || {};
          if (merchantSupplierTypeDesc) {
            return <span>{merchantSupplierTypeDesc}</span>;
          }
        },
      },
      ...(openTaxRate
        ? [
            {
              width: ColumnWidth.Remark,
              title: '采购税率(%)',
              dataIndex: 'tax',
              key: 'tax',
              sort: true,
              render: (_: string, record: SupplierMerchantListDTO) => {
                const { tax = PLACEHOLDER } = record.merchantBaseInfo || {};
                return tax;
              },
            },
          ]
        : []),
      {
        title: '业务用途',
        dataIndex: 'businessPurposeDesc',
        key: 'businessPurposeDesc',
        width: 130,
        render: (_, record) => {
          return record.cooperationDetailList
            ?.map((item) => item.businessPurposeDesc)
            .join(',');
        },
      },
      {
        title: '关联线上账号',
        dataIndex: 'supplierTenantName',
        key: 'supplierTenantName',
        width: 120,
        sort: true,
      },
      {
        dataIndex: 'billSynergyDesc',
        key: 'billSynergyDesc',
        width: 120,
        titleRender: () => (
          <SysTooltip title="关联线上账号并开启财务协同后，则接受合作客户推送的协同单据（单据包含：预收预付款单/收付款单），自己审核单据即可">
            财务协同
          </SysTooltip>
        ),
        title: '财务协同',
        render: (_, record) => {
          const { cooperateStatus, merchantBaseInfo } = record;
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
        title: '分销合作状态',
        key: 'cooperateStatusDesc',
        dataIndex: 'cooperateStatusDesc',
        sort: true,
        width: 120,
      },
      {
        title: '分销商城',
        key: 'distributorMall',
        dataIndex: 'distributorMall',
        width: 120,
        render: (_, record) => {
          const { supplierTenantId } = record;
          const { merchantSupplierType } = record?.merchantBaseInfo || {};
          if (
            supplierTenantId &&
            supplierTenantId !== '0' &&
            merchantSupplierType !== TenantQueryNamePrintingType['印刷厂']
          ) {
            return (
              <Link onClick={() => goToMall(record.supplierTenantId)}>
                查看分销商城
              </Link>
            );
          } else {
            return PLACEHOLDER;
          }
        },
      },
      {
        title: '供应商编码',
        key: 'merchantNo',
        dataIndex: 'merchantNo',
        width: 120,
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.merchantNo ?? '-';
        },
      },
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
        title: '供应商标签',
        key: 'supplierTags',
        dataIndex: 'supplierTags',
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
      {
        width: 'number',
        title: '采购折扣',
        key: 'purchaseDiscount',
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.purchaseDiscount ?? '-';
        },
      },
      // {
      //   title: '极速代发',
      //   key: 'lastProxyDelivery',
      //   dataIndex: 'lastProxyDelivery',
      //   width: 100,
      //   render: (_, record) => {
      //     return record.lastProxyDelivery ? '是' : '否';
      //   },
      // },
      {
        title: '启用状态',
        key: 'enableDesc',
        dataIndex: 'enableDesc',
        width: 100,
        sort: true,
        render: (_, record) => {
          return record.merchantBaseInfo?.enable ? '启用' : '停用';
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
        title: '默认账户名称',
        key: 'presetAccountName',
        dataIndex: 'presetAccountName',
        width: 120,
      },
      {
        title: '默认开户银行',
        key: 'presetOpeningBank',
        dataIndex: 'presetOpeningBank',
        width: 120,
      },
      {
        title: '默认银行账号',
        key: 'presetBankAccount',
        dataIndex: 'presetBankAccount',
        width: 120,
      },
      {
        title: '税号',
        key: 'taxNumber',
        dataIndex: 'taxNumber',
        width: 120,
        render: (_, record) => record?.financeInfoVO?.taxNumber ?? PLACEHOLDER,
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
                label: (
                  <InviteRegistration
                    authId={authIdsMap.supplierMgmt.inviteRegistration}
                    id={record.id}
                    reloadTable={reload}
                  />
                ),
                key: 'inviteRegistration',
                // 当印刷厂类型的供应商为【未合作】时，才显示该操作按钮，点击后显示邀请注册弹窗
                show:
                  record.merchantBaseInfo.merchantSupplierType ===
                    TenantQueryNamePrintingType['印刷厂'] &&
                  record.cooperateStatus === CooperativeStatusEnum['未合作'],
              },
              {
                label: (
                  <SingleInviteSupplyModal
                    trigger={<Link>邀请供应商</Link>}
                    id={record.id}
                  />
                ),
                authId: authIdsMap.supplierMgmt.inviteSupply,
                key: 'inviteSupply',
                show:
                  record.supplierTenantName === '' &&
                  record.merchantBaseInfo.merchantSupplierType !==
                    TenantQueryNamePrintingType['印刷厂'],
              },
              {
                label: <Link onClick={() => gotoEdit(record.id)}>编辑</Link>,
                key: 'edit',
                authId: authIdsMap.supplierMgmt.edit,
                show: true,
              },
              {
                label: (
                  <CooperativeReviewModal id={record.id} reload={reload} />
                ),
                key: 'cooperative',
                authId: authIdsMap.supplierMgmt.cooperative,
                show:
                  record.merchantBaseInfo.merchantSupplierType !==
                    TenantQueryNamePrintingType['印刷厂'] &&
                  record.cooperateStatus === CooperativeStatusEnum['待审核'],
              },
              {
                label: (
                  <ConfirmButton
                    modalProps={{
                      title: '终止分销合作',
                      content:
                        '确定终止线上分销合作吗? 终止后,无法再推单给供应商,也无法选品',
                      onOk: () => {
                        void mutateEndCooperation(record.id);
                      },
                    }}
                  >
                    {(onClick) => <Link onClick={onClick}>终止合作</Link>}
                  </ConfirmButton>
                ),
                key: 'stop',
                authId: authIdsMap.supplierMgmt.stopCooperation,
                show:
                  record.merchantBaseInfo.merchantSupplierType !==
                    TenantQueryNamePrintingType['印刷厂'] &&
                  record.cooperateStatus === CooperativeStatusEnum['已合作'],
              },
              {
                label: (
                  <ApplyCooperationModal
                    trigger={<Link>申请合作</Link>}
                    customName={
                      record?.merchantBaseInfo?.merchantCustomName ?? ''
                    }
                    onConfirm={async (params) => {
                      const response = await net.fetch(
                        basicSupplierMerchantApplyCooperation({
                          id: record.id,
                          supplierTenantId: record.supplierTenantId,
                          distributorTenantContact:
                            (params.contact as string) ?? '',
                          distributorTenantMobile:
                            (params.mobile as string) ?? '',
                          distributorTenantApplyInfo:
                            (params.applyInfo as string) ?? '',
                        }),
                      );
                      if (response.success) {
                        reload();
                      }
                      return response.success;
                    }}
                  />
                ),
                key: 'applyCooperation',
                //未合作且已关联账号展示 申请合作按钮
                show:
                  record.merchantBaseInfo.merchantSupplierType !==
                    TenantQueryNamePrintingType['印刷厂'] &&
                  record.cooperateStatus === CooperativeStatusEnum['未合作'] &&
                  !!record.supplierTenantName,
                authId: authIdsMap.supplierMgmt.applyCooperation,
              },
              {
                label: (
                  <ConfirmButton
                    modalProps={{
                      title: '撤回合作申请',
                      content: '确定撤回合作申请吗?',
                      onOk: () => {
                        void mutateWithdrawApply(record.id);
                      },
                    }}
                  >
                    {(onClick) => <Link onClick={onClick}>撤回</Link>}
                  </ConfirmButton>
                ),
                key: 'recall',
                authId: authIdsMap.supplierMgmt.recall,
                show:
                  record.merchantBaseInfo.merchantSupplierType !==
                    TenantQueryNamePrintingType['印刷厂'] &&
                  record.cooperateStatus === CooperativeStatusEnum['待授权'],
              },
              {
                label: <Link onClick={() => gotoDelete(record.id)}>删除</Link>,
                key: 'del',
                show: true,
                authId: authIdsMap.supplierMgmt.delete,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.supplierMgmt.name}
                    searchSource={SystemLogType.ERP}
                    id={record.merchantBaseInfo?.id ?? ''}
                    tableId="1736304426"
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
    handleSwitchBillSynergy,
    goToMall,
    reload,
    gotoEdit,
    mutateEndCooperation,
    mutateWithdrawApply,
    gotoDelete,
  ]);

  return {
    searchColumns,
    tableColumns,
  };
};
