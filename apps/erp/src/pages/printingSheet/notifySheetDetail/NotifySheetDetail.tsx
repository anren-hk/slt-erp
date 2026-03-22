import { CustomAnchor, Flex, Form, FullSpin } from '@slt/base-ui';
import { anchorItems } from './utils/constants';
import { BaseInfo } from './BaseInfo';
import { GoodDetail } from './GoodDetail';
import { PrintingDemand } from './PrintingDemand';
import { PrintingInfo } from './PrintingInfo';
import { PrintingCraft } from './PrintingCraft';
import { DeliveryAddress } from './DeliveryAddress';
import { BillAttachment } from './BillAttachment';
import { ReceiptFooter } from '@/components/biz';
import { DetailOperationBtn } from './DetailOperationBtn';
import { useNotifyForSheetOperation } from '../hooks/useNotifyForSheetOperation';
import { BillTypeEnum } from '@slt/utils';

function NotifySheetDetail() {
  const {
    id,
    containerRef,
    form,
    showName,
    detailData,
    getCurrentAnchor,
    onChange,
    handleAdd,
    handleCancel,
  } = useNotifyForSheetOperation();

  return (
    <Flex className="relative h-full w-full">
      {detailData ? (
        <>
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
              id="notifySheetOperationForm"
              autoFocusField={false}
              enableUnsavedWarning={false}
              scrollToFirstError={{ block: 'center' }}
              form={form}
              labelWidth={84}
              initialValues={detailData}
              validateTrigger={['onBlur']}
              disabled
            >
              <Flex vertical gap="small">
                <BaseInfo />
                <Form.Item
                  name="goodsDetail"
                  id="goodsDetail"
                  wrapperCol={{ span: 24 }}
                  className="mb-0"
                >
                  <GoodDetail />
                </Form.Item>
                <PrintingDemand rootForm={form} />
                <Form.Item
                  name="printingPackageInfoList"
                  id="printingPackageInfoList"
                  wrapperCol={{ span: 24 }}
                  className="mb-0"
                >
                  <PrintingInfo />
                </Form.Item>
                <Form.Item
                  name="printingPackageCraftList"
                  id="printingPackageCraftList"
                  wrapperCol={{ span: 24 }}
                  className="mb-0"
                >
                  <PrintingCraft />
                </Form.Item>
                <Form.Item
                  name="printingReceiveAddressDetailList"
                  id="printingReceiveAddressDetailList"
                  wrapperCol={{ span: 24 }}
                  className="mb-0"
                >
                  <DeliveryAddress />
                </Form.Item>
                <Form.Item
                  name="printingBillAttachmentList"
                  id="printingBillAttachmentList"
                  wrapperCol={{ span: 24 }}
                  className="mb-0"
                >
                  <BillAttachment />
                </Form.Item>
              </Flex>
            </Form>
          </Flex>
          <Flex className="absolute bottom-0 left-0 right-0 z-10 w-full">
            <ReceiptFooter
              billType={BillTypeEnum.印刷通知单}
              detailInfo={detailData}
              pageType="view"
              showAddBtn={false}
              showSaveDraftBtn={false}
              handleSave={() => {
                return;
              }}
              handleCancel={handleCancel}
              handleAdd={handleAdd}
              customEditBtn={
                <DetailOperationBtn detailData={detailData} id={id} />
              }
            />
          </Flex>
        </>
      ) : (
        <FullSpin spinning={!detailData} />
      )}
    </Flex>
  );
}

export default NotifySheetDetail;
