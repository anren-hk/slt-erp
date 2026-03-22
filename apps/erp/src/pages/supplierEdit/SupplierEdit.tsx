import {
  contactInfoConfigs,
  getSupplierBaseInfoConfigs,
  getSynergyConfigs,
  UserReceiptAndDeliveryInfo,
} from '@/components/biz';
import { useMerchantRelationUpdate } from '@/hooks/bizHooks';
import {
  Anchor,
  Button,
  Condition,
  ConfigForm,
  Flex,
  Form,
  Partition,
  useAnchor,
} from '@slt/base-ui';
import {
  enumToOptions,
  MerchantType,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import { useMemo, useRef } from 'react';
import { distributionInfoConfigs } from './formConfig';
import { createStyles } from 'antd-style';
import { anchorItems } from './anchorItems';
import { useQuery } from '@slt/net-query';
import { purchaseConfigQueryService } from '@slt/services';
import { useOpenTaxRate } from '@/store/system';
import { BankInfoEditableTable } from '@/components/biz/merchantRelation/BankInfoEditableTable';
import { getSupplierFinanceInfoConfigs } from '@/components/biz/merchantRelation/financeInfoConfigs';

// todo:考虑重新封装和新增的
const SupplierEdit = () => {
  const { styles } = useStyles();

  const {
    handleSave,
    handleCancel,
    form,
    showCooperationDetail,
    isMutating,
    echoMerchantDetail,
    showSynergyConfig,
    onMerchantNameBlur,
    showCooperationDetailList,
    handleSwitchChange,
  } = useMerchantRelationUpdate(MerchantType.SUPPLIER);

  const openTaxRate = useOpenTaxRate();
  const { getCurrentAnchor, onChange } = useAnchor();
  // const { cooperateStatus } = echoMerchantDetail;

  const containerRef = useRef<HTMLDivElement>(null);

  const { data: purchaseData } = useQuery(purchaseConfigQueryService());

  const merchantSupplierOptions = useMemo(() => {
    const { printCoordination } = purchaseData || {};
    // 如果 printCoordination 为 false，过滤掉 '出版社' 对应的值
    if (printCoordination === false) {
      return enumToOptions(TenantQueryNamePrintingType, [2, 3]); // 传入需要过滤掉的值 2
    }
    // 如果 printCoordination 为 true 或其他情况，返回全部选项
    return enumToOptions(TenantQueryNamePrintingType, [2]);
  }, [purchaseData]);

  const financeInfoConfigs = useMemo(() => getSupplierFinanceInfoConfigs(), []);

  return (
    <Flex vertical className={styles.rootContainer}>
      <Flex className={styles.container}>
        <Flex className={styles.anchorContainer}>
          <Anchor
            direction="vertical"
            items={anchorItems}
            targetOffset={0}
            offsetTop={-60}
            getContainer={() => containerRef.current || document.body}
            getCurrentAnchor={getCurrentAnchor}
            onChange={onChange}
            className={styles.anchor}
          />
        </Flex>
        <Flex
          ref={containerRef}
          vertical
          className={styles.formContainer}
          gap="middle"
        >
          <Form
            autoFocusField
            labelWidth={100}
            form={form}
            id="distributorEdit"
            labelAlign="right"
            initialValues={{
              lastProxyDelivery: false,
              ...echoMerchantDetail,
            }}
          >
            <Flex vertical gap="small">
              <Partition id="baseInfo" title="基础信息">
                <ConfigForm
                  proportion={3}
                  isShowAll
                  list={getSupplierBaseInfoConfigs({
                    mode: 'edit',
                    onMerchantNameBlur,
                    showCooperationDetail,
                    cooperationDetailList:
                      echoMerchantDetail?.cooperationDetailList,
                    merchantSupplierOptions,
                    showCooperationDetailList,
                    openTaxRate,
                  })}
                />
              </Partition>
              <Condition visible={showSynergyConfig}>
                <Partition title="协同配置">
                  <ConfigForm
                    proportion={1}
                    list={getSynergyConfigs(handleSwitchChange)}
                  />
                </Partition>
              </Condition>
              <Partition id="contactInfo" title="联系信息">
                <ConfigForm
                  proportion={3}
                  isShowAll
                  list={contactInfoConfigs}
                />
              </Partition>
              <Partition title="财务信息" id="financeInfo">
                <ConfigForm
                  proportion={4}
                  isShowAll
                  list={financeInfoConfigs}
                />
                <Form.Item name="accountBankList" noStyle>
                  <BankInfoEditableTable isViewMode={false} />
                </Form.Item>
              </Partition>
              <UserReceiptAndDeliveryInfo userType="supplier" />
              <Partition id="distributionInfo" title="分销信息">
                <ConfigForm
                  proportion={3}
                  isShowAll
                  list={distributionInfoConfigs}
                />
              </Partition>
            </Flex>
          </Form>
        </Flex>
      </Flex>
      <Flex
        justify="end"
        gap={8}
        className="flex w-full justify-end border-t border-t-split bg-white p-sm"
      >
        <Button size="large" onClick={handleCancel}>
          取消
        </Button>
        <Button
          size="large"
          type="primary"
          onClick={handleSave}
          loading={isMutating}
        >
          保存
        </Button>
      </Flex>
    </Flex>
  );
};

export default SupplierEdit;

const useStyles = createStyles(({ token, css }) => ({
  rootContainer: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  container: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  anchorContainer: css`
    padding: ${token.paddingSM}px ${token.paddingXS}px;
    margin-right: ${token.marginXS}px;
    background-color: white;
    .ant-anchor::before {
      display: none;
    }
    .ant-anchor-ink {
      display: none !important;
    }
    .ant-anchor-link {
      margin-bottom: ${token.marginSM}px;
    }
    .ant-anchor-link-active {
      background-color: ${token.colorPrimaryBg};
      transition: background-color 0.5s ease;
    }
  `,
  anchor: css`
    .ant-anchor-link {
      padding-inline-end: ${token.paddingMD}px !important;
    }
  `,
  formContainer: css`
    overflow: auto;
    width: 100%;
    padding-right: ${token.paddingXS}px;
  `,
  bottomContainer: css`
    padding: ${token.paddingSM}px;
    background-color: ${token.colorWhite};
    border-top: 1px solid ${token.colorBorder};
    .ant-btn {
      font-size: ${token.fontSizeLG}px;
    }
  `,
}));
