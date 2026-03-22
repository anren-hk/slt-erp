import { useMerchantRelationSave } from '@/hooks/bizHooks';
import {
  CustomAnchor,
  ConfigForm,
  Flex,
  Form,
  type ModalRef,
  Partition,
  useAnchor,
  Button,
} from '@slt/base-ui';
import {
  enumToOptions,
  MerchantType,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import { Fragment, useMemo, useRef } from 'react';

import { anchorItems } from './constants/anchorItems';
import {
  contactInfoConfigs,
  getSupplierBaseInfoConfigs,
  InviteSupplierModal,
  UserReceiptAndDeliveryInfo,
} from '@/components/biz';
import { useActions, useOpenTaxRate } from '@/store/system';
import { useQuery } from '@slt/net-query';
import { purchaseConfigQueryService } from '@slt/services';
import { getSupplierFinanceInfoConfigs } from '@/components/biz/merchantRelation/financeInfoConfigs';
import { BankInfoEditableTable } from '@/components/biz/merchantRelation/BankInfoEditableTable';

const SupplierAdd = () => {
  const addModalRef = useRef<ModalRef>();
  const inviteModalRef = useRef<ModalRef>();

  const {
    form,
    isMutating,
    showCooperationDetail,
    showCooperationDetailList,
    handleSave,
    onMerchantNameBlur,
  } = useMerchantRelationSave(MerchantType.SUPPLIER);

  const openTaxRate = useOpenTaxRate();
  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();
  const { getCurrentAnchor, onChange } = useAnchor();
  const { data: purchaseData } = useQuery(purchaseConfigQueryService());

  const containerRef = useRef<HTMLDivElement>(null);

  const onOpenInviteModal = () => {
    addModalRef.current?.onClose(); // 关闭新增 Modal
    inviteModalRef.current?.onOpen(); // 打开邀请 Modal
  };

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
    <Fragment>
      <Flex className="h-full w-full overflow-hidden">
        <CustomAnchor
          showRightBorder={false}
          items={anchorItems}
          getContainer={() => containerRef.current || document.body}
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
        />
        <Flex vertical className="h-full w-full overflow-hidden">
          <Form
            autoFocusField
            labelWidth={100}
            form={form}
            id="supplierAdd"
            labelAlign="right"
            className="h-full w-full overflow-hidden"
          >
            <Flex
              vertical
              ref={containerRef}
              className="h-full w-full overflow-auto"
            >
              <Partition title="基础信息" id="baseInfo">
                <ConfigForm
                  proportion={4}
                  isShowAll
                  list={getSupplierBaseInfoConfigs({
                    mode: 'add',
                    showCooperationDetail,
                    openTaxRate,
                    merchantSupplierOptions,
                    onMerchantNameBlur,
                    onOpenInviteModal,
                    showCooperationDetailList,
                  })}
                />
              </Partition>
              <Partition title="联系信息" id="contactInfo" className="mt-xs">
                <ConfigForm
                  proportion={4}
                  isShowAll
                  list={contactInfoConfigs}
                />
              </Partition>
              <Partition title="财务信息" id="financeInfo" className="mt-xs">
                <ConfigForm
                  proportion={4}
                  isShowAll
                  list={financeInfoConfigs}
                />
                <Form.Item name="accountBankList" noStyle>
                  <BankInfoEditableTable isViewMode={false} />
                </Form.Item>
              </Partition>
              <UserReceiptAndDeliveryInfo
                userType="supplier"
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

      <InviteSupplierModal modalRef={inviteModalRef} />
    </Fragment>
  );
};

export default SupplierAdd;
