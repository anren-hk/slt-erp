import {
  AddGoodsSkuModal,
  CheckBeforeEdit,
  GoodsSkuDistributionType,
  ReceiptFooter,
  ReceiptWatermark,
  SaveFailedReasonModal,
} from '@/components/biz';
import {
  Col,
  Condition,
  ConfigForm,
  EditableTable,
  Flex,
  Form,
  LinkButton,
  Partition,
  Row,
  Spin,
} from '@slt/base-ui';
import { billTransferBillCheckDeleteOrUpdate } from '@slt/services';
import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import { debounce } from 'lodash-es';
import type { InventoryCheckInfoProps } from '../type';
import { useInventoryReportLossInfo } from './hooks/useInventoryAllotOutInfo';
import { useInventoryReportLossInfoForm } from './hooks/useInventoryAllotOutInfoForm';
import { useStyles } from './InWarehouseAddEdit.styles';

/**调拨出库单详情 */
export const InventoryAllotOutInfo = (props: InventoryCheckInfoProps) => {
  const {
    isDetail,
    isEdit,
    isQimenOrder,
    isWarehouse,
    type,
    id,
    form,
    telNumber,
    addressSendCascaderRef,
    addressReceiverCascaderRef,
    detailInfo,
    detailLoading,
    formDeliveryColumns,
    dataSource,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    departmentOptions,
    rules,
    tableRowClassName,
    handleReceiptCancel,
    handleReceiptSave,
    handleReceiptAdd,
    handleBatchModify,
    handleDelete,
    onSelectedGoods,
    onRowDataChange,
    onValuesChange,
    handleSaveContinue,
    onCreateReceiptNo,
    onEditReceiptNo,
    isDetailCloudWarehouse,
  } = useInventoryReportLossInfo(props);
  const { billStatus } = detailInfo || {};

  const { styles } = useStyles();

  const {
    formBasicColumns,
    formTakeDeliveryColumns,
    formExpressDeliveryColumns,
    tableColumns,
    isCloudWarehouse,
  } = useInventoryReportLossInfoForm(
    isDetail,
    isEdit,
    isQimenOrder,
    isWarehouse,
    telNumber,
    departmentOptions,
    billNoRepeatRef,
    addressSendCascaderRef,
    addressReceiverCascaderRef,
    handleDelete,
  );

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              id={!isDetail ? 'InventoryAllotOutInfo' : ''}
              name="InventoryAllotOutInfo"
              className="w-full"
              labelWidth={80}
              form={form}
              disabled={isDetail}
              initialValues={detailInfo}
              onValuesChange={onValuesChange}
            >
              <Partition title="基本信息" className="relative">
                <ConfigForm proportion={4} isShowAll list={formBasicColumns} />
                <ReceiptWatermark
                  showWatermark={isDetail}
                  sceneType="dockingCloudWH"
                  billStatus={billStatus}
                />
              </Partition>
              <Partition title="商品明细" className="mt-xs">
                <Row>
                  <Col span={24}>
                    <Form.Item
                      label=""
                      name="goodsList"
                      className={styles.form_item_style}
                      rules={rules}
                    >
                      <Condition visible={!(isDetail || isQimenOrder)}>
                        <Flex className="mb-xs" vertical={false} gap={8}>
                          <AddGoodsSkuModal
                            title="商品选择"
                            tableId="1731401597"
                            selectionType="checkbox"
                            distributionTypes={[GoodsSkuDistributionType.商品]}
                            extraParams={{
                              enable: EnableGoodsEnum.启用,
                            }}
                            needSubGoodsList
                            trigger={(onClick) => {
                              return (
                                <LinkButton onClick={onClick} sceneType="add">
                                  添加商品
                                </LinkButton>
                              );
                            }}
                            onOk={onSelectedGoods}
                          />
                        </Flex>
                      </Condition>

                      <EditableTable
                        id="inventoryAllotOutInfoEditableTable"
                        rowKey="uid"
                        ref={editableTableRef}
                        resizableHeader
                        virtual
                        columnsSetting
                        pagination={false}
                        columns={tableColumns}
                        dataSource={dataSource}
                        scroll={{ y: 500 }}
                        rowClassName={tableRowClassName}
                        handleSave={debounce(onRowDataChange, 200)}
                        onBatchModify={handleBatchModify}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Partition>

              <Partition title="收件信息" className="relative">
                <ConfigForm
                  proportion={4}
                  isShowAll
                  list={formTakeDeliveryColumns}
                />
              </Partition>

              <Partition title="寄件信息" className="relative">
                <ConfigForm
                  proportion={4}
                  isShowAll
                  list={formExpressDeliveryColumns}
                />
              </Partition>

              <Partition title="交货信息" className="relative">
                <ConfigForm
                  proportion={4}
                  isShowAll
                  list={formDeliveryColumns}
                />
              </Partition>
            </Form>
          </Flex>
          {/* 单据footer */}
          <ReceiptFooter
            billType={BillTypeEnum.调拨出库单}
            pageType={type}
            detailInfo={detailInfo}
            handleCancel={handleReceiptCancel}
            handleSave={handleReceiptSave}
            handleAdd={handleReceiptAdd}
            isCloudWarehouse={isCloudWarehouse || isDetailCloudWarehouse}
            showSaveDraftBtn={!isQimenOrder}
            customEditBtn={
              <CheckBeforeEdit
                authId="2160"
                showBtn
                closePreTab
                receiptType={BillTypeEnum.调拨出库单}
                id={id}
                beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
              />
            }
            addAuthId="2158"
            editAuthId="2160"
          />
          <SaveFailedReasonModal
            ref={saveFailedReasonModalRef}
            onSaveContinue={handleSaveContinue}
            onCreateReceiptNo={onCreateReceiptNo}
            onEditReceiptNo={onEditReceiptNo}
          />
        </>
      ) : (
        <Spin className="flex h-full w-full items-center justify-center" />
      )}
    </Flex>
  );
};

export default InventoryAllotOutInfo;
