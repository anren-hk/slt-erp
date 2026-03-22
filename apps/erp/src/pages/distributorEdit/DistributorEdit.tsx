import {
  ConfigForm,
  Flex,
  Form,
  Partition,
  Button,
  useAnchor,
  Condition,
  CustomAnchor,
} from '@slt/base-ui';
import { genDistributionInfoConfigs } from './formConfig';
import {
  contactInfoConfigs,
  getDistributorBaseInfoConfigs,
  getSettlementInfoConfigs,
  getSynergyConfigs,
  UserReceiptAndDeliveryInfo,
} from '@/components/biz';
import { useMerchantRelationUpdate } from '@/hooks/bizHooks';
import { MerchantType } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useRef } from 'react';
import { anchorItems } from './anchorItems';
import { useOpenTaxRate } from '@/store/system';

const DistributorEdit = () => {
  const { styles } = useStyles();

  const {
    form,
    isMutating,
    echoMerchantDetail,
    showSynergyConfig,
    handleSave,
    handleCancel,
    onMerchantNameBlur,
    handleSwitchChange,
  } = useMerchantRelationUpdate(MerchantType.DISTRIBUTOR);

  const { getCurrentAnchor, onChange } = useAnchor();
  const openTaxRate = useOpenTaxRate();

  const containerRef = useRef<HTMLDivElement>(null);

  /**
   * @description: 判断是否展示业务用途（字段cooperationDetailList）
   * TODO：初次有闪烁问题，排查优化
   * @return {*}
   */
  const isShowCooperationDetailList = () => {
    if (echoMerchantDetail.cooperationDetailList?.length === 0) {
      return ['cooperationDetailList'];
    } else {
      return [];
    }
  };

  return (
    <Flex vertical className={styles.rootContainer}>
      <Flex className={styles.container}>
        <CustomAnchor
          showRightBorder={false}
          items={anchorItems}
          getContainer={() => containerRef.current || document.body}
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
        />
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
                  list={getDistributorBaseInfoConfigs({
                    mode: 'edit',
                    onMerchantNameBlur,
                    cooperationDetailList:
                      echoMerchantDetail?.cooperationDetailList,
                    hiddenFields: isShowCooperationDetailList(),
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
              <Partition id="settlementInfo" title="结算信息">
                <ConfigForm
                  proportion={1}
                  isShowAll
                  list={getSettlementInfoConfigs()}
                />
              </Partition>
              <Partition id="contactInfo" title="联系信息">
                <ConfigForm
                  proportion={3}
                  isShowAll
                  list={contactInfoConfigs}
                />
              </Partition>
              <UserReceiptAndDeliveryInfo userType="distributor" />
              <Partition id="distributionInfo" title="分销信息">
                <ConfigForm
                  proportion={3}
                  isShowAll
                  list={genDistributionInfoConfigs(
                    echoMerchantDetail?.distributorTenantName,
                  )}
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

export default DistributorEdit;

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
