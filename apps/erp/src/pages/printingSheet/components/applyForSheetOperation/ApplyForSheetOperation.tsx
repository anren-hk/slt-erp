import {
  CustomAnchor,
  Flex,
  Form,
  Partition,
  type UploadFile,
} from '@slt/base-ui';
import type { ApplyForSheetOperationProps } from './types';
import { anchorItems } from './utils/constants';
import { BaseInfo } from './BaseInfo';
import { GoodDetail } from './GoodDetail';
import { PrintingDemand } from './PrintingDemand';
import { PrintingInfo } from './PrintingInfo';
import { PrintingCraft } from './PrintingCraft';
import { DeliveryAddress } from './DeliveryAddress';
import { BillAttachment } from './BillAttachment';
import { ReceiptFooter, SaveFailedReasonModal } from '@/components/biz';
import { useApplyForSheetOperation } from '../../hooks/useApplyForSheetOperation';
import { DetailOperationBtn } from './DetailOperationBtn';
import { UploadStatus } from '@slt/upload-core';
import { BillTypeEnum } from '@slt/utils';

const pageType = {
  1: 'add',
  2: 'edit',
  3: 'view',
};

export const ApplyForSheetOperation = (props: ApplyForSheetOperationProps) => {
  const {
    id,
    type,
    containerRef,
    form,
    record,
    saveFailedReasonModalRef,
    goodsDetailRef,
    printingInfoRef,
    printingCraftRef,
    deliveryAddressRef,
    billNoRepeatRef,
    initialValues,
    saveLoading,
    saveDraftLoading,
    detailData,
    goodsDetailRules,
    printingInfoRules,
    printingCraftRules,
    deliveryAddressRules,
    printingReceiveAddressValidator,
    getCurrentAnchor,
    onChange,
    handleAdd,
    handleCancel,
    handleSave,
    handleSaveContinue,
    onCreateReceiptNo,
    onEditReceiptNo,
    onValuesChange,
  } = useApplyForSheetOperation(props);

  return (
    <Flex className="relative h-full w-full">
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
        className="h-full w-full overflow-scroll pb-[65px]"
      >
        <Form
          id="applyForSheetOperationForm"
          autoFocusField={false}
          enableUnsavedWarning={type !== 3}
          scrollToFirstError={{ block: 'center' }}
          form={form}
          labelWidth={84}
          initialValues={initialValues}
          validateTrigger={['onBlur']}
          onValuesChange={onValuesChange}
          disabled={type === 3}
        >
          <Flex vertical gap="small">
            <BaseInfo
              billNoRepeatRef={billNoRepeatRef}
              detailData={detailData}
              type={type}
            />
            <Partition title="商品明细" id="goodsDetail">
              <Form.Item
                name="goodsDetail"
                wrapperCol={{ span: 24 }}
                className="mb-0"
                rules={goodsDetailRules}
              >
                <GoodDetail goodsDetailRef={goodsDetailRef} type={type} />
              </Form.Item>
            </Partition>
            <PrintingDemand rootForm={form} type={type} />
            <Form.Item
              name="printingPackageInfoList"
              id="printingPackageInfoList"
              wrapperCol={{ span: 24 }}
              className="mb-0"
              rules={printingInfoRules}
            >
              <PrintingInfo printingInfoRef={printingInfoRef} type={type} />
            </Form.Item>
            <Form.Item
              name="printingPackageCraftList"
              id="printingPackageCraftList"
              wrapperCol={{ span: 24 }}
              className="mb-0"
              rules={printingCraftRules}
            >
              <PrintingCraft printingCraftRef={printingCraftRef} type={type} />
            </Form.Item>
            <Form.Item
              name="printingReceiveAddressDetailList"
              id="printingReceiveAddressDetailList"
              wrapperCol={{ span: 24 }}
              className="mb-0"
              validateFirst
              rules={[
                ...deliveryAddressRules,
                {
                  validator: printingReceiveAddressValidator,
                },
              ]}
            >
              <DeliveryAddress
                deliveryAddressRef={deliveryAddressRef}
                type={type}
              />
            </Form.Item>
            <Partition title="单据附件" id="printingBillAttachmentList">
              <Form.Item
                name="printingBillAttachmentList"
                wrapperCol={{ span: 24 }}
                className="mb-0"
                rules={[
                  {
                    validator: (_, value: UploadFile[]) => {
                      if (!value) {
                        return Promise.resolve();
                      }

                      const hasNoSuccess = value.some((file) => {
                        return file.status !== UploadStatus.Done;
                      });
                      if (hasNoSuccess) {
                        return Promise.reject(
                          new Error('存在附件没有上传成功'),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
                validateTrigger={['onChange']}
              >
                <BillAttachment type={type} />
              </Form.Item>
            </Partition>
          </Flex>
        </Form>
      </Flex>
      <Flex className="absolute bottom-0 left-0 right-0 z-10 w-full">
        <ReceiptFooter
          billType={BillTypeEnum.印刷申请单}
          pageType={pageType[type]}
          detailInfo={type === 1 && id ? undefined : detailData}
          handleSave={handleSave}
          handleCancel={handleCancel}
          handleAdd={handleAdd}
          customEditBtn={
            <DetailOperationBtn record={record} detailData={detailData} />
          }
          addAuthId="2219"
          saveLoading={saveLoading}
          saveDraftLoading={saveDraftLoading}
        />
        <SaveFailedReasonModal
          ref={saveFailedReasonModalRef}
          onSaveContinue={handleSaveContinue}
          onCreateReceiptNo={onCreateReceiptNo}
          onEditReceiptNo={onEditReceiptNo}
        />
      </Flex>
    </Flex>
  );
};
