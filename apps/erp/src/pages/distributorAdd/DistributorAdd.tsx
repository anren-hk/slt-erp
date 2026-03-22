import {
  contactInfoConfigs,
  getDistributorBaseInfoConfigs,
  getSettlementInfoConfigs,
  UserReceiptAndDeliveryInfo,
} from '@/components/biz';
import { useMerchantRelationSave } from '@/hooks/bizHooks';
import { useActions, useOpenTaxRate } from '@/store/system';
import {
  Button,
  ConfigForm,
  CustomAnchor,
  Flex,
  Form,
  Partition,
  useAnchor,
} from '@slt/base-ui';
import { MerchantType } from '@slt/utils';
import { useRef } from 'react';
import { anchorItems } from './constants/anchorItems';

const DistributorAdd = () => {
  const { form, isMutating, handleSave, onMerchantNameBlur } =
    useMerchantRelationSave(MerchantType.DISTRIBUTOR);
  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();
  const { getCurrentAnchor, onChange } = useAnchor();
  const openTaxRate = useOpenTaxRate();

  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <Flex className="h-full w-full overflow-hidden">
      <CustomAnchor
        showRightBorder={false}
        items={anchorItems}
        getContainer={() => containerRef.current || document.body}
        getCurrentAnchor={getCurrentAnchor}
        onChange={onChange}
      />
      <Flex vertical className="h-auto w-full overflow-hidden">
        <Form
          autoFocusField
          labelWidth={100}
          form={form}
          id="distributorAdd"
          labelAlign="right"
          className="h-full w-full overflow-hidden"
        >
          <Flex
            vertical
            ref={containerRef}
            className="h-full w-full overflow-auto"
          >
            <Partition id="baseInfo" title="基础信息">
              <ConfigForm
                proportion={4}
                isShowAll
                list={getDistributorBaseInfoConfigs({
                  mode: 'add',
                  onMerchantNameBlur,
                  hiddenFields: ['cooperationDetailList'], //不展示的字段
                  openTaxRate,
                })}
              />
            </Partition>
            <Partition id="settlementInfo" title="结算信息" className="mt-xs">
              <ConfigForm
                proportion={1}
                isShowAll
                list={getSettlementInfoConfigs()}
              />
            </Partition>
            <Partition id="contactInfo" title="联系信息" className="mt-xs">
              <ConfigForm proportion={4} isShowAll list={contactInfoConfigs} />
            </Partition>
            <UserReceiptAndDeliveryInfo
              userType="distributor"
              wrapClassName="mt-xs"
            />
          </Flex>
        </Form>
        <Flex
          justify="end"
          gap={8}
          className="flex w-full justify-end border-t border-t-split bg-white p-sm"
        >
          <Button size="large" onClick={closeActiveTab}>
            取消
          </Button>
          <Button
            size="large"
            type="primary"
            onClick={() => handleSave(closeAndRefreshPrevTab)}
            loading={isMutating}
          >
            保存
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default DistributorAdd;
