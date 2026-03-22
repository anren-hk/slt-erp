import { useMerchantRelationSave } from '@/hooks/bizHooks';
import {
  CustomAnchor,
  ConfigForm,
  Flex,
  Form,
  Modal,
  type ModalProps,
  type ModalRef,
  Partition,
  useAnchor,
} from '@slt/base-ui';
import {
  enumToOptions,
  MerchantType,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import { Fragment, useMemo, useRef } from 'react';
import { InviteSupplierModal } from '../inviteSupplierModal/InviteSupplierModal';
import { getSupplierBaseInfoConfigs } from '../merchantRelation/baseInfoConfigs';
import { contactInfoConfigs } from '../merchantRelation/contactInfoConfigs';
import { anchorItems } from './constants/anchorItems';
import { purchaseConfigQueryService } from '@slt/services';
import { useQuery } from '@slt/net-query';
import { UserReceiptAndDeliveryInfo } from '../userReceiptAndDeliveryInfo/UserReceiptAndDeliveryInfo';

type Props = {
  trigger: ModalProps['trigger'];
  reload?: () => void;
};

export const AddSupplierModal = (props: Props) => {
  const { trigger, reload } = props;

  const addModalRef = useRef<ModalRef>();
  const inviteModalRef = useRef<ModalRef>();

  const { form, isMutating, handleSave, handleInitForm, onMerchantNameBlur } =
    useMerchantRelationSave(MerchantType.SUPPLIER, reload);

  const { getCurrentAnchor, onChange } = useAnchor();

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

  const onOpenInviteModal = () => {
    addModalRef.current?.onClose(); // 关闭新增 Modal
    inviteModalRef.current?.onOpen(); // 打开邀请 Modal
  };

  return (
    <Fragment>
      <Modal
        type="edit"
        size="xl"
        title="新增供应商"
        ref={addModalRef}
        onBeforeTrigger={handleInitForm}
        trigger={trigger}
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
              id="supplierAdd"
              labelAlign="right"
              enableUnsavedWarning={false}
              className="h-full w-full overflow-hidden"
            >
              <Flex
                vertical
                ref={containerRef}
                className="h-full w-full overflow-auto"
              >
                <Partition title="基础信息" id="baseInfo">
                  <ConfigForm
                    proportion={2}
                    isShowAll
                    list={getSupplierBaseInfoConfigs({
                      mode: 'add',
                      onMerchantNameBlur,
                      onOpenInviteModal,
                      merchantSupplierOptions,
                    })}
                  />
                </Partition>
                <Partition title="联系信息" id="contactInfo">
                  <ConfigForm
                    proportion={2}
                    isShowAll
                    list={contactInfoConfigs}
                  />
                </Partition>
                <UserReceiptAndDeliveryInfo userType="supplier" />
              </Flex>
            </Form>
          </Flex>
        </Flex>
      </Modal>

      <InviteSupplierModal modalRef={inviteModalRef} />
    </Fragment>
  );
};
