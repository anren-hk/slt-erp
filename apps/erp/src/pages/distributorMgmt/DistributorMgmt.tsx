import { BatchModifyModal, MerchantAlert } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useOpenTaxRate, useTabSearch, useUserInfo } from '@/store/system';
import { Button, Flex, Form, Space, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import {
  BatchDropdown,
  BizTable,
  ExportBusinessType,
  SelectTagModal,
  SelectTagModalUseCase,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicDistributorMerchantTotalDataService,
  BasicTagType,
  distributorMerchantBatchUpdateEnable,
  distributorMerchantList,
  type DistributorMerchantListDTO,
  type DistributorMerchantListParams,
} from '@slt/services';
import {
  CooperativeStatusEnum,
  DEFAULT_AMOUNT,
  MerchantSourceTypeEnum,
  MerchantType,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { isEmpty } from 'lodash-es';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import PromotionMallModal from '../supplierDistributionMallDetail/PromotionMallModal';
import CreditStatusEdit from './components/CreditStatusEdit';
import { LineOfCreditDropdown } from './components/lineOfCreditDropdown/LineOfCreditDropdown';
import { useDistributorMgmt } from './useDistributorMgmt';
import { authIdsMap } from '@/constants/authIds';
import { MerchantImportButton } from '@/components/biz/merchantImportButton/MerchantImportButton';
import { getSupplierExportConfigs } from './data';

const { Text } = Typography;

const DistributorMgmt = () => {
  const { tabSearch } = useTabSearch();
  const [form] = Form.useForm<CommonRecord>();
  const tableRef = useRef<BizTableRef<DistributorMerchantListDTO>>(null);

  const openTaxRate = useOpenTaxRate();
  const userInfo = useUserInfo();
  const { styles } = useStyles();
  const { openTab } = useOpenTab();

  const [summaryData, setSummaryData] = useState<CommonRecord>({});
  const [searchData, setSearchData] = useState<DistributorMerchantListParams>();

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const { searchColumns, tableColumns, initialValues } = useDistributorMgmt({
    reload: reloadTable,
    tableRef,
  });

  const { mutate: mutateEnableDistributor } = useMutation(
    distributorMerchantBatchUpdateEnable,
  );
  const { mutate: mutateBasicDistributorMerchantTotalData } = useMutation(
    basicDistributorMerchantTotalDataService,
  );

  const handleQUery = useCallback(() => {
    tableRef.current?.query({
      cooperateStatusList: [CooperativeStatusEnum['待审核']],
    });
  }, [tableRef]);

  const customItems = useMemo(() => {
    return [
      {
        key: 'tag',
        authId: authIdsMap.distributorMgmt.edit,
        label: (
          <SelectTagModal
            tagType={BasicTagType['客户标签']}
            scene="batch"
            tableRef={tableRef}
            useCase={SelectTagModalUseCase['客户']}
            btnText={<Text className="whitespace-nowrap">客户标签</Text>}
          />
        ),
      },
      {
        key: 'sales',
        authId: authIdsMap.distributorMgmt.edit,
        label: (
          <BatchModifyModal
            type="sales"
            merchantType={MerchantType.DISTRIBUTOR}
            tableRef={tableRef}
          />
        ),
      },
      {
        key: 'level',
        authId: authIdsMap.distributorMgmt.edit,
        label: (
          <BatchModifyModal
            type="distributorLevel"
            merchantType={MerchantType.DISTRIBUTOR}
            tableRef={tableRef}
          />
        ),
      },
      {
        key: 'freeze',
        authId: authIdsMap.distributorMgmt.freeze,
        label: <CreditStatusEdit freeze tableRef={tableRef} />,
      },
      {
        key: 'unfreeze',
        authId: authIdsMap.distributorMgmt.unfreeze,
        label: <CreditStatusEdit tableRef={tableRef} />,
      },
    ];
  }, []);

  const noticePromotion = useCallback(() => {
    return (
      <div className={styles.invite_notice}>
        <p>1.邀请客户成功后，将自动创建一条业务用途为线上分销的客户</p>
        <p>
          2.若邀请的客户在系统内已手动创建，请将原数据停用，并将原数据的未处理账务手动调整为新增客户的期初账务
        </p>
      </div>
    );
  }, [styles.invite_notice]);

  useEffect(() => {
    if (!isEmpty(tabSearch) && form) {
      form.resetFields();
      form.setFieldsValue(tabSearch);
      setTimeout(() => {
        form.submit();
      }, 0);
    }
  }, [tabSearch, form]);

  useEffect(() => {
    if (!searchData) {
      return;
    }

    void mutateBasicDistributorMerchantTotalData(searchData).then((res) => {
      if (res.data) {
        const {
          /** 合计预收款 */
          totalAdvanceAmount = DEFAULT_AMOUNT,
          /** 合计应收账款 */
          totalReceivableAmount = DEFAULT_AMOUNT,
          /** 合计可用额度 */
          totalUsableCreditAmount = DEFAULT_AMOUNT,
          /** 合计信用额度 */
          totalRemainCreditAmount = DEFAULT_AMOUNT,
          /** 总信用额度 */
          totalCreditLimit = DEFAULT_AMOUNT,
        } = res.data;
        setSummaryData({
          totalAdvanceAmount,
          receivableAmount: totalReceivableAmount,
          usableCreditAmount: totalUsableCreditAmount,
          remainCreditAmount: totalRemainCreditAmount,
          totalCreditLimit,
        });
      }
    });
  }, [searchData, mutateBasicDistributorMerchantTotalData]);

  const initialEnableValues = useMemo(() => {
    return !isEmpty(tabSearch)
      ? {}
      : {
          enable: 1,
        };
  }, [tabSearch]);

  return (
    <Flex vertical className="h-0 flex-1">
      <MerchantAlert
        merchantType={MerchantType.DISTRIBUTOR}
        onQuery={handleQUery}
      />
      <Flex className="h-0 flex-1">
        <BizTable
          manualRequest={!isEmpty(tabSearch)}
          requestConfig={{
            api: distributorMerchantList(),
            beforeData: {
              beforeSearchData: (data) => {
                setSearchData(data as DistributorMerchantListParams);
                return data;
              },
            },
          }}
          table={{
            tableRef,
            id: 'distributorMgmt',
            rowKey: 'id',
            columns: tableColumns,
            rowSelection: { type: 'checkbox', columnWidth: 42 },
            wrapperClassName: 'px-sm',
          }}
          summaryData={summaryData}
          toolbar={{
            left: (
              <Space>
                <PromotionMallModal
                  customFormTips={noticePromotion()}
                  promotionTitle="邀请客户"
                  linkUrlLabel="邀请链接"
                  showHiddenFormItemList={[
                    'promotionContent',
                    'merchantName',
                    'merchantDescription',
                  ]}
                >
                  {(onClick) => {
                    return (
                      <Button
                        type="primary"
                        authId={authIdsMap.distributorMgmt.inviteDistributor}
                        onClick={() => {
                          onClick(String(userInfo?.userId));
                        }}
                      >
                        邀请客户
                      </Button>
                    );
                  }}
                </PromotionMallModal>
                <Button
                  authId={authIdsMap.distributorMgmt.add}
                  onClick={() => {
                    openTab(routerMap.distributorAdd.route);
                  }}
                >
                  新增客户
                </Button>
                <MerchantImportButton
                  merchantType={MerchantType.DISTRIBUTOR}
                  importAuthId={authIdsMap.distributorMgmt.add}
                  searchForm={form}
                  getExportConfigs={() =>
                    getSupplierExportConfigs({ openTaxRate })
                  }
                />
                <BatchDropdown
                  tableRef={tableRef}
                  customItems={{ after: customItems }}
                  disableProps={{
                    authId: authIdsMap.distributorMgmt.disable,
                    batchResult: false,
                    onConfirm: (ids) => {
                      return mutateEnableDistributor({
                        idList: ids,
                        enable: false,
                      });
                    },
                  }}
                  enableProps={{
                    authId: authIdsMap.distributorMgmt.enable,
                    batchResult: false,
                    onConfirm: (ids) => {
                      return mutateEnableDistributor({
                        idList: ids,
                        enable: true,
                      });
                    },
                  }}
                />
                <LineOfCreditDropdown
                  tableRef={
                    tableRef as unknown as RefObject<BizTableRef<CommonRecord>>
                  }
                  reload={reloadTable}
                />
              </Space>
            ),
          }}
          showRowIndex
          search={{
            searchColumns,
            enableQuerySettings: true,
            initialValues: {
              ...initialValues,
              sourceList: [
                MerchantSourceTypeEnum.手动创建,
                MerchantSourceTypeEnum.导入创建,
                MerchantSourceTypeEnum.选品市场,
                MerchantSourceTypeEnum.客户邀请,
                MerchantSourceTypeEnum.主动邀请,
              ],
              ...initialEnableValues,
            },
            form,
          }}
          exportConfig={{
            businessType: ExportBusinessType.客户导出,
            authId: authIdsMap.distributorMgmt.export,
          }}
        />
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  invite_notice: css`
    padding: ${token.paddingSM}px ${token.paddingXS}px;
    border: 2px solid #fdebca;
    background-color: #fef4e6;
  `,
}));

export default DistributorMgmt;
