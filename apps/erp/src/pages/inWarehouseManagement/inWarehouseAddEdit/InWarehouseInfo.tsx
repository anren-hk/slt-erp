import {
  AddGoodsSkuFromOrderModal,
  AddGoodsSkuModal,
  CheckBeforeEdit,
  GoodsSkuDistributionType,
  ImportGoodsModal,
  ReceiptFooter,
  ReceiptGoodsEditableTable,
  ReceiptWatermark,
  SaveFailedReasonModal,
  UpdateActualStock,
} from '@/components/biz';
import {
  Col,
  Condition,
  ConfigForm,
  Flex,
  Form,
  LinkButton,
  Partition,
  Row,
  Spin,
  Typography,
} from '@slt/base-ui';
import {
  billCheckCanEditOrDeletePurchaseBill,
  type PurchaseOrderBillDetailDTO,
} from '@slt/services';
import {
  BillBusinessType,
  BillCreateTypeEnum,
  BillTypeEnum,
  EnableGoodsEnum,
} from '@slt/utils';
import { debounce } from 'lodash-es';
import { useMemo } from 'react';
import type { InWarehouseInfoProps } from '../types';
import { useGetColumns } from './columns';
import { getBaseInfoConfigs, getFinanceInfoConfigs } from './formConfig';
import { useInWarehouseInfo } from './hooks/useInWarehouseInfo';
import { useStyles } from './inWarehouseAddEdit.styles';
import { checkAddGoodsMaxNumRule } from '@/hooks/bizHooks';
import { maxBillDetailRows } from '@/constants/bill';
import type { OriginalSelectedGoodsDTO } from '@/hooks/bizHooks/receipt/types';
import type { PurchaseBillGoodsDTO } from '@slt/services';

export const InWarehouseInfo = (props: InWarehouseInfoProps) => {
  const { styles } = useStyles();
  const {
    isDetail,
    isEdit,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    editableTableRef,
    type,
    id,
    form,
    dataSource,
    expandColumn,
    detailInfo,
    detailLoading,
    restAdvancePayment,
    accountAdvanceAmount,
    departmentOptions,
    totalInfo,
    saveLoading,
    saveDraftLoading,
    businessType,
    purchaseData,
    defaultBusinessType,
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
    onSelectedGoodsFromBill,
    onSelectedBill,
    checkBeforeClick,
    checkAfterSelected,
    supplierId,
    warehouseId,
    warehouseInfo,
    getImportGoodsList,
    goPriorityOfPriceValue,
    getPriceByFormula,
    batchUpdateActualStock,
  } = useInWarehouseInfo(props);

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
      style: {},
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
    isEdit,
    isDetail,
    expandColumn,
    form,
    handleDelete,
    handleMarkGift,
    isQimenOrder: detailInfo?.billCreateType === BillCreateTypeEnum.奇门推送,
    goPriorityOfPriceValue,
    handleBatchModify,
    getPriceByFormula,
  });

  const searchParams = useMemo(() => {
    return [
      {
        filedName: 'supplierId',
        filedValue: supplierId,
        disabled: supplierId ? true : false,
      },
      {
        filedName: 'warehouseId',
        filedValue: warehouseId,
        disabled: warehouseId ? true : false,
      },
    ];
  }, [warehouseId, supplierId]);

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              enableUnsavedWarning={isDetail ? false : true}
              id={
                !isDetail ? 'inWarehouseInfoForm' : 'inWarehouseInfoFormDetail'
              }
              name="inWarehouseInfoForm"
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
                      defaultBusinessType,
                      businessType,
                      purchaseData,
                      warehouseInfo,
                      billNoRepeatRef,
                      departmentOptions,
                      type,
                      isEdit,
                      isQimenOrder:
                        detailInfo?.billCreateType ===
                        BillCreateTypeEnum.奇门推送,
                    })}
                  />
                  <ReceiptWatermark
                    showWatermark={isDetail}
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
                        <Condition
                          visible={
                            !(
                              isDetail ||
                              detailInfo?.billCreateType ===
                                BillCreateTypeEnum.奇门推送
                            )
                          }
                        >
                          <Flex className="mb-xs" vertical={false} gap={12}>
                            <AddGoodsSkuModal
                              title="商品选择"
                              tableId="1731401597"
                              selectionType="checkbox"
                              distributionTypes={[
                                GoodsSkuDistributionType.商品,
                                GoodsSkuDistributionType.组合,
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
                              onModalCanClose={(list) =>
                                checkAfterSelected(list?.length)
                              }
                              onOk={(list) => {
                                void onSelectedGoods(list);
                              }}
                              limitSelectedProducts={checkAddGoodsMaxNumRule}
                            />
                            <AddGoodsSkuFromOrderModal
                              title="选择采购订单"
                              trigger={
                                <LinkButton sceneType="add">
                                  选择采购订单
                                </LinkButton>
                              }
                              billType={BillTypeEnum.采购订单}
                              onSelectedGoodsChange={(list, selectBillRows) =>
                                onSelectedGoodsFromBill(
                                  list as PurchaseBillGoodsDTO[],
                                  selectBillRows,
                                )
                              }
                              onSelectedBillsChange={(list) =>
                                onSelectedBill(
                                  list as PurchaseOrderBillDetailDTO[],
                                )
                              }
                              searchParams={searchParams}
                              selectedNum={dataSource?.length}
                              maxNum={maxBillDetailRows}
                              beforeTrigger={async () =>
                                await checkBeforeClick()
                              }
                            />
                            <ImportGoodsModal
                              needCheckTax
                              billType={BillTypeEnum.采购入库单}
                              title="导入采购入库单"
                              importDesc={importDesc}
                              selectedNum={dataSource?.length}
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
                        <ReceiptGoodsEditableTable
                          resizableHeader
                          columnsSetting
                          id="inWarehouseInfoEditableTable"
                          rowKey="uid"
                          ref={editableTableRef}
                          pagination={false}
                          virtual
                          columns={columns}
                          enableScrollOptimization
                          dataSource={dataSource}
                          summaryData={totalInfo}
                          showIndex
                          scroll={{ x: '100%', y: 500 }}
                          handleSave={debounce(
                            (row, list, changed) =>
                              onRowDataChange(
                                row as PurchaseBillGoodsDTO,
                                list as PurchaseBillGoodsDTO[],
                                changed,
                              ),
                            200,
                          )}
                          onBatchModify={handleBatchModify}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Partition>
                <Partition title="财务信息" className="mt-xs">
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
                </Partition>
              </Flex>
            </Form>
          </Flex>

          <ReceiptFooter
            billType={BillTypeEnum.采购入库单}
            pageType={type}
            detailInfo={detailInfo}
            handleSave={handleSave}
            handleCancel={handleCancel}
            handleAdd={handleAdd}
            customEditBtn={
              businessType === BillBusinessType.入库印刷协同 ? (
                <></>
              ) : (
                <CheckBeforeEdit
                  authId="744"
                  showBtn
                  closePreTab
                  receiptType={BillTypeEnum.采购入库单}
                  id={id}
                  beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
                />
              )
            }
            addAuthId="743"
            editAuthId="744"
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
