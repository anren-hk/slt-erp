import {
  AddGoodsSkuModal,
  CheckBeforeEdit,
  GoodsSkuDistributionType,
  ImportGoodsModal,
  ReceiptFooter,
  ReceiptWatermark,
  SaveFailedReasonModal,
} from '@/components/biz';
import { CheckType } from '@/pages/inventoryReportLoss/type';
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
  Typography,
} from '@slt/base-ui';
import { stockTakeUpdateOrDeleteCheck } from '@slt/services';
import { BillBusinessType, BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import { debounce } from 'lodash-es';
import type { InventoryCheckInfoProps } from '../type';
import { useInventoryCheckAddForm } from './hooks/useInventoryCheckAddForm';
import { useInventoryCheckInfo } from './hooks/useInventoryCheckInfo';
import { useStyles } from './inWarehouseAddEdit.styles';

const importDesc = [
  {
    text: (
      <>
        <Typography.Text className="text-primary">
          规格编码、数量必填；
        </Typography.Text>
        <Typography.Text>备注可选填，超过200字时，将自动截取</Typography.Text>
      </>
    ),
  },
  {
    text: '若导入商品已存在，将进行导入更新',
  },
  {
    text: '单次最多支持导入1000条数据，超过请分批导入',
  },
];

/**库存盘点详情单 */
export const InventoryCheckInfo = (props: InventoryCheckInfoProps) => {
  const {
    isDetail,
    isEdit,
    isQimenOrder,
    isCouldDraftEdit,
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
    isSelectInventoryWarehouseValidator,
    tableRowClassName,
    handleReceiptCancel,
    handleReceiptSave,
    handleReceiptAdd,
    handleBatchModify,
    handleDelete,
    onSelectedGoods,
    onRowDataChange,
    onValuesChange,
    onCreateReceiptNo,
    handleSaveContinue,
    onEditReceiptNo,
    onChangeWarehouseId,
    getImportGoodsList,
  } = useInventoryCheckInfo(props);
  const { billStatus } = detailInfo || {};

  const { styles } = useStyles();
  const { formColumns, tableColumns } = useInventoryCheckAddForm(
    isDetail,
    isEdit,
    isQimenOrder,
    isCouldDraftEdit,
    departmentOptions,
    billNoRepeatRef,
    handleDelete,
    onChangeWarehouseId,
  );

  const summaryData = [
    {
      key: 'actualStock',
      needDecimals: 2,
    },
    {
      key: 'num',
    },
    {
      key: 'stockDifference',
    },
  ];

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              id={!isDetail ? 'inventoryCheckInfoForm' : ''}
              name="inventoryCheckInfoForm"
              className="flex w-full flex-col"
              labelWidth={80}
              form={form}
              disabled={isDetail || isCouldDraftEdit}
              initialValues={detailInfo}
              onValuesChange={onValuesChange}
            >
              <Partition title="基本信息" className="relative">
                <ConfigForm proportion={4} isShowAll list={formColumns} />
                <ReceiptWatermark
                  showWatermark={isDetail}
                  billStatus={billStatus}
                />
              </Partition>
              <Partition title="商品明细" className="mt-xs flex-1">
                <Row>
                  <Col span={24}>
                    <Form.Item
                      label=""
                      name="goodsList"
                      className={styles.form_item_style}
                      rules={rules}
                    >
                      <Condition
                        visible={
                          !(isDetail || isCouldDraftEdit || isQimenOrder)
                        }
                      >
                        <Flex className="mb-xs" vertical={false} gap={12}>
                          <AddGoodsSkuModal
                            title="商品选择"
                            tableId="1731401597"
                            selectionType="checkbox"
                            distributionTypes={[GoodsSkuDistributionType.商品]}
                            needSubGoodsList
                            extraParams={{
                              enable: EnableGoodsEnum.启用,
                            }}
                            trigger={(onClick) => {
                              return (
                                <LinkButton
                                  sceneType="add"
                                  onClick={() => {
                                    if (isSelectInventoryWarehouseValidator()) {
                                      onClick();
                                    }
                                  }}
                                >
                                  添加商品
                                </LinkButton>
                              );
                            }}
                            onOk={onSelectedGoods}
                          />
                          <ImportGoodsModal
                            billType={BillTypeEnum.盘点单}
                            title="导入盘点单"
                            importDesc={importDesc}
                            selectedNum={dataSource?.length || 0}
                            maxNum={999999999}
                            getImportGoodsList={getImportGoodsList}
                            beforeTrigger={isSelectInventoryWarehouseValidator}
                          />
                        </Flex>
                      </Condition>
                      <EditableTable
                        id="inventoryCheckInfoEditableTable"
                        rowKey="uid"
                        ref={editableTableRef}
                        resizableHeader
                        columnsSetting
                        pagination={false}
                        columns={tableColumns}
                        dataSource={dataSource}
                        summaryData={summaryData}
                        scroll={{ y: 500 }}
                        virtual
                        rowClassName={tableRowClassName}
                        handleSave={debounce(onRowDataChange, 200)}
                        onBatchModify={handleBatchModify}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Partition>
            </Form>
            {/* 单据footer */}
          </Flex>
          <ReceiptFooter
            billType={BillTypeEnum.盘点单}
            pageType={type}
            detailInfo={detailInfo}
            handleCancel={handleReceiptCancel}
            handleSave={handleReceiptSave}
            handleAdd={handleReceiptAdd}
            customEditBtn={
              <CheckBeforeEdit
                authId="898"
                showBtn
                closePreTab
                receiptType={BillTypeEnum.盘点单}
                id={id}
                beforeCheckRequestParams={{
                  id: detailInfo?.id,
                  billNo: detailInfo?.billNo,
                  businessType: BillBusinessType.盘点单库存盘点,
                  billStatus,
                  checkType: CheckType.编辑,
                }}
                beforeCheckRequest={stockTakeUpdateOrDeleteCheck}
              />
            }
            addAuthId="896"
            editAuthId="898"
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

export default InventoryCheckInfo;
