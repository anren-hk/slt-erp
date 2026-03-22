import { useMerchantRelationSave } from '@/hooks/bizHooks';
import {
  CustomAnchor,
  ConfigForm,
  Flex,
  Form,
  Modal,
  Partition,
  useAnchor,
  type ModalProps,
} from '@slt/base-ui';
import { MerchantType } from '@slt/utils';
import { useRef } from 'react';
import { getDistributorBaseInfoConfigs } from '../merchantRelation/baseInfoConfigs';
import { contactInfoConfigs } from '../merchantRelation/contactInfoConfigs';
import { getSettlementInfoConfigs } from '../merchantRelation/settlementInfoConfigs';
import { anchorItems } from './constants/anchorItems';
import { UserReceiptAndDeliveryInfo } from '../userReceiptAndDeliveryInfo/UserReceiptAndDeliveryInfo';

type Props = {
  trigger: ModalProps['trigger'];
  reload: () => void;
};

export const AddDistributorModal = (props: Props) => {
  const { trigger, reload } = props;

  const { form, isMutating, handleSave, handleInitForm, onMerchantNameBlur } =
    useMerchantRelationSave(MerchantType.DISTRIBUTOR, reload);

  const { getCurrentAnchor, onChange } = useAnchor();

  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <Modal
      type="edit"
      size="xl"
      title="新增客户"
      trigger={trigger}
      onBeforeTrigger={handleInitForm}
      confirmLoading={isMutating}
      onOk={handleSave}
    >
      <Flex className="max-h-[500px] w-full overflow-hidden">
        <CustomAnchor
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
            enableUnsavedWarning={false}
            className="h-full w-full overflow-hidden"
            mbSize="small"
          >
            <Flex
              vertical
              ref={containerRef}
              className="h-full w-full overflow-auto"
            >
              <Partition id="baseInfo" title="基础信息">
                <ConfigForm
                  proportion={2}
                  isShowAll
                  list={getDistributorBaseInfoConfigs({
                    mode: 'add',
                    onMerchantNameBlur,
                    hiddenFields: ['cooperationDetailList'], //不展示的字段
                  })}
                />
              </Partition>
              <Partition id="settlementInfo" title="结算信息">
                <ConfigForm
                  proportion={1}
                  isShowAll
                  list={getSettlementInfoConfigs()}
                />
              </Partition>
              <Partition id="contactInfo" title="联系信息">
                <ConfigForm
                  proportion={2}
                  isShowAll
                  list={contactInfoConfigs}
                />
              </Partition>
              <UserReceiptAndDeliveryInfo userType="distributor" />
            </Flex>
          </Form>
        </Flex>
      </Flex>
    </Modal>
  );
};
