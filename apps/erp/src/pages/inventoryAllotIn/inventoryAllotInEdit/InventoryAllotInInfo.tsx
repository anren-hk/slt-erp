import {
  CheckBeforeEdit,
  ReceiptFooter,
  ReceiptWatermark,
  SaveFailedReasonModal,
} from '@/components/biz';
import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';
import {
  Col,
  ConfigForm,
  EditableTable,
  Flex,
  Form,
  Partition,
  Row,
  Spin,
} from '@slt/base-ui';
import { billTransferBillCheckDeleteOrUpdate } from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { debounce } from 'lodash-es';
import type { InventoryCheckInfoProps } from '../type';
import { useInventoryAllotInInfo } from './hooks/useInventoryAllotInInfo';
import { useInventoryAllotInInfoForm } from './hooks/useInventoryAllotInInfoForm';
import { useStyles } from './inWarehouseAddEdit.styles';

/**调拨入库单详情 */
export const InventoryAllotInInfo = (props: InventoryCheckInfoProps) => {
  const {
    isDetail,
    isEdit,
    isQimenOrder,
    type,
    id,
    form,
    detailInfo,
    detailLoading,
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
  } = useInventoryAllotInInfo(props);
  const { billStatus } = detailInfo || {};

  const { styles } = useStyles();

  const { formColumns, tableColumns } = useInventoryAllotInInfoForm(
    form,
    isDetail,
    isEdit,
    isQimenOrder,
    departmentOptions,
    billNoRepeatRef,
    handleDelete,
    onSelectedGoods,
  );

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              id={!isDetail ? 'InventoryAllotInInfo' : ''}
              name="InventoryAllotInInfo"
              className="w-full"
              labelWidth={80}
              form={form}
              disabled={isDetail}
              initialValues={detailInfo}
              onValuesChange={onValuesChange}
            >
              <Partition title="基本信息" className="relative">
                <ConfigForm proportion={4} isShowAll list={formColumns} />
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
                      <EditableTable
                        id="inventoryAllotInInfoEditableTable"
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
            </Form>
          </Flex>
          {/* 单据footer */}
          <ReceiptFooter
            billType={BillTypeEnum.调拨入库单}
            pageType={type}
            detailInfo={detailInfo}
            handleCancel={handleReceiptCancel}
            handleSave={handleReceiptSave}
            handleAdd={handleReceiptAdd}
            customEditBtn={
              <CheckBeforeEdit
                authId="2153"
                showBtn
                closePreTab
                receiptType={BillTypeEnum.调拨入库单}
                id={id}
                beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
              />
            }
            addAuthId="2151"
            editAuthId="2153"
          />
          <SaveFailedReasonModal
            ref={saveFailedReasonModalRef}
            onSaveContinue={(list) =>
              handleSaveContinue(list as NewResultGoodsDTO[])
            }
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

export default InventoryAllotInInfo;
