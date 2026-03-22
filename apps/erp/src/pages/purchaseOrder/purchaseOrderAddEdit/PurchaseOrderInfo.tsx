import {
  AddGoodsSkuModal,
  CheckBeforeEdit,
  GoodsSkuDistributionType,
  ImportGoodsModal,
  ReceiptFooter,
  ReceiptWatermark,
  SaveFailedReasonModal,
  UpdateActualStock,
} from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';
import { maxBillDetailRows } from '@/constants/bill';
import { checkAddGoodsMaxNumRule } from '@/hooks/bizHooks';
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
  type FormProps,
} from '@slt/base-ui';
import { billCheckCanEditOrDeletePurchaseBill } from '@slt/services';
import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import { debounce } from 'lodash-es';
import { useMemo } from 'react';
import type { PurchaseOrderInfoProps } from '../types';
import { useGetColumns } from './columns';
import { getBaseInfoConfigs } from './formConfig';
import { usePurchaseOrderInfo } from './hooks/usePurchaseOrderInfo';
import { useStyles } from './purchaseOrderAddEdit.styles';
import { useJudgeIsCloudWarehouse } from '@/hooks/bizHooks/useJudgeIsCloudWarehouse';

export const PurchaseOrderInfo = (props: PurchaseOrderInfoProps) => {
  const { styles } = useStyles();

  const { isCloudWarehouse, getWarehouseIsCloud } = useJudgeIsCloudWarehouse();
  const {
    isDetail,
    isEdit,
    isQimenOrder,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    editableTableRef,
    type,
    id,
    form,
    dataSource,
    // expandColumn,
    detailInfo,
    detailLoading,
    // restAdvancePayment,
    // accountAdvanceAmount,
    departmentOptions,
    totalInfo,
    saveLoading,
    saveDraftLoading,
    rules,
    openTaxRate,
    onRowDataChange,
    onSelectedGoods,
    handleDelete,
    handleSave,
    handleSaveContinue,
    handleCancel,
    handleMarkGift,
    handleBatchModify,
    goodsListValidator,
    onCreateReceiptNo,
    onEditReceiptNo,
    onValuesChange,
    handleAdd,
    checkBeforeClick,
    getImportGoodsList,
    checkAfterSelected,
    goPriorityOfPriceValue,
    getPriceByFormula,
    batchUpdateActualStock,
  } = usePurchaseOrderInfo({
    ...props,
    getWarehouseIsCloud,
  });
  const costAmountText = useMemo(
    () => `${openTaxRate ? '含税' : '折前'}单价`,
    [openTaxRate],
  );

  const importDesc = [
    {
      text: (
        <>
          <Typography.Text className="text-red-6">
            规格编码、数量必填；
          </Typography.Text>
          <Typography.Text>{costAmountText}、折扣和备注选填</Typography.Text>
        </>
      ),
    },
    {
      text: (
        <>
          未填写折前单价或折扣时,将按照
          <Typography.Link onClick={goPriorityOfPriceValue}>
            采购价格取值配置
          </Typography.Link>
          中的优先级取值，备注超过200字时，将自动截取
        </>
      ),
    },
    {
      text: `最多支持导入${maxBillDetailRows}条`,
    },
  ];

  const { billStatus } = detailInfo || {};

  const { columns } = useGetColumns({
    isDetail,
    isEdit,
    isQimenOrder,
    form,
    handleDelete,
    handleMarkGift,
    type,
    goPriorityOfPriceValue,
    handleBatchModify,
    getPriceByFormula,
  });

  const formProps: FormProps = useMemo(() => {
    return isDetail
      ? { enableUnsavedWarning: false }
      : { id: 'purchaseOrderInfoForm', enableUnsavedWarning: true };
  }, [isDetail]);
  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              {...formProps}
              name="purchaseOrderInfoForm"
              className="w-full"
              labelWidth={80}
              form={form}
              initialValues={detailInfo}
              onValuesChange={onValuesChange}
              disabled={isDetail}
            >
              <Flex vertical>
                <Partition title="基本信息" className="relative">
                  <ConfigForm
                    proportion={4}
                    isShowAll
                    list={getBaseInfoConfigs({
                      isEdit,
                      isQimenOrder,
                      billNoRepeatRef,
                      departmentOptions,
                      getWarehouseIsCloud,
                    })}
                  />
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
                        validateFirst
                        rules={[
                          ...rules,
                          {
                            validator: goodsListValidator,
                          },
                        ]}
                      >
                        <Condition visible={!(isDetail || isQimenOrder)}>
                          <Flex className="mb-xs" vertical={false} gap={12}>
                            <AddGoodsSkuModal
                              title="商品选择"
                              tableId="1731401597"
                              selectionType="checkbox"
                              distributionTypes={[
                                GoodsSkuDistributionType.商品,
                              ]}
                              extraParams={{
                                enable: EnableGoodsEnum.启用,
                              }}
                              needSubGoodsList
                              trigger={(onClick) => (
                                <LinkButton
                                  sceneType="add"
                                  onClick={() => checkBeforeClick(onClick)}
                                >
                                  添加商品
                                </LinkButton>
                              )}
                              onOk={(list) => {
                                void onSelectedGoods(list);
                              }}
                              onModalCanClose={(list) =>
                                checkAfterSelected(list?.length)
                              }
                              limitSelectedProducts={checkAddGoodsMaxNumRule}
                            />
                            <ImportGoodsModal
                              needCheckTax
                              billType={BillTypeEnum.采购订单}
                              title="导入采购订单"
                              importDesc={importDesc}
                              selectedNum={dataSource?.length || 0}
                              maxNum={maxBillDetailRows}
                              getImportGoodsList={getImportGoodsList}
                              beforeTrigger={checkBeforeClick}
                            />
                            <UpdateActualStock
                              updateActualStock={() => {
                                void batchUpdateActualStock(true);
                              }}
                            />
                          </Flex>
                        </Condition>
                        <EditableTable
                          id="purchaseOrderInfoEditableTable"
                          rowKey="uid"
                          ref={editableTableRef}
                          resizableHeader
                          columnsSetting
                          pagination={false}
                          columns={columns}
                          dataSource={dataSource}
                          summaryData={totalInfo}
                          scroll={{ y: 500 }}
                          virtual
                          handleSave={debounce((row, list, changed) => {
                            return onRowDataChange(row, list, changed);
                          }, 200)}
                          onBatchModify={handleBatchModify}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Partition>
                {/* <Partition title="财务信息" className="mt-xs">
                  <ConfigForm
                    proportion={4}
                    isShowAll
                    list={getFinanceInfoConfigs({
                      isDetail,
                      form,
                      accountAdvanceAmount,
                      restAdvancePayment,
                    })}
                  />
                </Partition> */}
              </Flex>
            </Form>
          </Flex>
          <ReceiptFooter
            billType={BillTypeEnum.采购订单}
            pageType={type}
            detailInfo={detailInfo}
            handleSave={handleSave}
            handleCancel={handleCancel}
            handleAdd={handleAdd}
            isCloudWarehouse={isCloudWarehouse}
            showSaveDraftBtn={!detailInfo?.extOriginalId}
            customEditBtn={
              <CheckBeforeEdit
                authId={authIdsMap.purchaseOrder.edit}
                showBtn
                closePreTab
                receiptType={BillTypeEnum.采购订单}
                id={id}
                beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
              />
            }
            addAuthId={authIdsMap.purchaseOrder.add}
            editAuthId={authIdsMap.purchaseOrder.edit}
            saveLoading={saveLoading}
            saveDraftLoading={saveDraftLoading}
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
