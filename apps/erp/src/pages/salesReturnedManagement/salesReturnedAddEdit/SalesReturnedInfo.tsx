import {
  AddGoodsSkuFromOrderModal,
  AddGoodsSkuModal,
  AddressRecognition,
  CheckBeforeEdit,
  GoodsSkuDistributionType,
  ImportGoodsModal,
  ReceiptFooter,
  ReceiptGoodsEditableTable,
  ReceiptWatermark,
  SaveFailedReasonModal,
} from '@/components/biz';
import {
  Col,
  Condition,
  ConfigForm,
  Flex,
  Form,
  LinkButton,
  msgWarn,
  Partition,
  Row,
  Spin,
  Typography,
} from '@slt/base-ui';
import { debounce } from 'lodash-es';
import { useMemo } from 'react';
import type { SalesReturnedInfoProps } from '../types';
import { getColumns } from './columns';
import {
  getBaseInfoConfigs,
  getExpressInfoConfigs,
  getFinanceInfoConfigs,
} from './formConfig';
import { useSalesReturnedInfo } from './hooks/useSalesReturnedInfo';
import { useStyles } from './salesReturnedAddEdit.styles';
import { billCheckCanEditOrDeleteSaleBill } from '@slt/services';
import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import { checkAddGoodsMaxNumRule } from '@/hooks/bizHooks';
import { maxBillDetailRows } from '@/constants/bill';
import { expandedTableRowKey } from '../utils';
import { useJudgeIsCloudWarehouse } from '@/hooks/bizHooks/useJudgeIsCloudWarehouse';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const SalesReturnedInfo = (props: SalesReturnedInfoProps) => {
  const { styles } = useStyles();
  const { isCloudWarehouse, getWarehouseIsCloud } = useJudgeIsCloudWarehouse();
  const {
    isDetail,
    isEdit,
    isQimenOrder,
    businessType,
    consumerId,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    editableTableRef,
    addressCascaderRef,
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
    isLoading,
    saveLoading,
    saveDraftLoading,
    rules,
    openTaxRate,
    onRowDataChange,
    onSelectedGoods,
    handleDelete,
    handleMarkGift,
    handleSave,
    handleSaveContinue,
    handleCancel,
    handleBatchModify,
    goodsListValidator,
    onCreateReceiptNo,
    onEditReceiptNo,
    onValuesChange,
    handleAdd,
    handleQuickShare,
    handleAddressRecognitionEcho,
    onSelectedGoodsFromBill,
    onSelectedBillFromBill,
    total,
    checkBeforeClick,
    getImportGoodsList,
    getPriceByFormula,
  } = useSalesReturnedInfo({
    ...props,
    getWarehouseIsCloud,
  });

  const { costVisible } = useCostAuthContext();

  const { billStatus } = detailInfo || {};

  const costAmountText = useMemo(
    () => `${openTaxRate ? '含税' : '折前'}单价`,
    [openTaxRate],
  );

  const importDesc = useMemo(
    () => [
      {
        text: (
          <>
            <Typography.Text className="text-primary">
              规格编码、数量必填；
            </Typography.Text>
            <Typography.Text>{costAmountText}、折扣、备注选填</Typography.Text>
          </>
        ),
      },
      {
        text: `折扣和${costAmountText}未填写时，默认根据价格策略优先级取值；备注超过200字时，将自动截取`,
      },
      {
        text: `最多支持导入${maxBillDetailRows}条`,
      },
    ],
    [costAmountText],
  );

  const warehouseId = Form.useWatch('warehouseId', form);
  const supplier = Form.useWatch('supplier', form);

  const columns = useMemo(
    () =>
      getColumns({
        costVisible,
        isDetail,
        isEdit,
        isQimenOrder,
        businessType,
        expandColumn,
        openTaxRate,
        handleDelete,
        handleMarkGift,
        handleBatchModify,
        form,
        getPriceByFormula,
        warehouseId,
        supplier,
        consumerId,
      }),
    [
      costVisible,
      isDetail,
      isEdit,
      isQimenOrder,
      businessType,
      expandColumn,
      openTaxRate,
      handleDelete,
      handleMarkGift,
      handleBatchModify,
      form,
      getPriceByFormula,
      warehouseId,
      consumerId,
      supplier,
    ],
  );

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              enableUnsavedWarning={!isDetail}
              id={
                !isDetail ? 'salesReturnInfoForm' : 'salesReturnInfoFormDetail'
              }
              name="salesReturnInfoForm"
              className="w-full"
              labelWidth={80}
              form={form}
              initialValues={detailInfo}
              onValuesChange={onValuesChange}
              disabled={isDetail}
            >
              <Flex vertical gap={12}>
                <Partition title="基本信息" wrapperClassName="relative">
                  <ConfigForm
                    proportion={4}
                    isShowAll
                    list={getBaseInfoConfigs({
                      billNoRepeatRef,
                      departmentOptions,
                      isDetail,
                      isEdit,
                      isQimenOrder,
                      businessType,
                      getWarehouseIsCloud,
                    })}
                  />
                  <ReceiptWatermark
                    showWatermark={isDetail}
                    sceneType="dockingCloudWH"
                    billStatus={billStatus}
                  />
                </Partition>
                <Partition title="收货信息">
                  <Row>
                    <Col span={18} className="px-xs">
                      <ConfigForm
                        proportion={3}
                        isShowAll
                        list={getExpressInfoConfigs({
                          form,
                          addressCascaderRef,
                          isDetail,
                        })}
                      />
                    </Col>
                    <Col span={6} className="px-xs">
                      {isDetail ? null : (
                        <Form.Item name="aiAddress" wrapperCol={{ span: 24 }}>
                          <AddressRecognition
                            textAreaProps={{
                              style: {
                                height: 88,
                                minHeight: 88,
                                maxHeight: 88,
                              },
                            }}
                            updateCallback={handleAddressRecognitionEcho}
                          />
                        </Form.Item>
                      )}
                    </Col>
                  </Row>
                </Partition>
                <Partition title="商品明细">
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
                              extraParams={{
                                enable: EnableGoodsEnum.启用,
                              }}
                              distributionTypes={[
                                GoodsSkuDistributionType.商品,
                                GoodsSkuDistributionType.组合,
                              ]}
                              needSubGoodsList
                              trigger={(onClick) => {
                                return (
                                  <LinkButton
                                    sceneType="add"
                                    onClick={() => checkBeforeClick(onClick)}
                                  >
                                    添加商品
                                  </LinkButton>
                                );
                              }}
                              onOk={onSelectedGoods}
                              limitSelectedProducts={checkAddGoodsMaxNumRule}
                            />

                            <AddGoodsSkuFromOrderModal
                              billType={BillTypeEnum.销售出库单}
                              beforeTrigger={async () => {
                                const result = checkBeforeClick();
                                if (result) {
                                  !consumerId && msgWarn('请先选择客户');
                                  return !!consumerId;
                                }
                                return false;
                              }}
                              trigger={
                                <LinkButton sceneType="add">
                                  选择销售出库单
                                </LinkButton>
                              }
                              searchParams={[
                                {
                                  filedName: 'consumerId',
                                  filedValue: consumerId?.value,
                                  disabled: !consumerId,
                                },
                              ]}
                              onSelectedGoodsChange={(val) => {
                                onSelectedGoodsFromBill(val);
                              }}
                              onSelectedBillsChange={(val) => {
                                onSelectedBillFromBill(val);
                              }}
                              selectedNum={dataSource?.length}
                              maxNum={maxBillDetailRows}
                            />
                            <ImportGoodsModal
                              needCheckTax
                              billType={BillTypeEnum.销售退货单}
                              title="导入销售退货单"
                              importDesc={importDesc}
                              selectedNum={dataSource?.length}
                              maxNum={maxBillDetailRows}
                              getImportGoodsList={getImportGoodsList}
                            />
                          </Flex>
                        </Condition>

                        <ReceiptGoodsEditableTable
                          id="salesReturnEditableTable"
                          rowKey={expandedTableRowKey}
                          ref={editableTableRef}
                          resizableHeader
                          columnsSetting
                          pagination={false}
                          columns={columns}
                          dataSource={dataSource}
                          loading={isLoading}
                          scroll={{ y: 500 }}
                          virtual
                          showIndex
                          summaryData={total}
                          handleSave={debounce(onRowDataChange, 200)}
                          onBatchModify={handleBatchModify}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Partition>
                <Partition title="财务信息">
                  <ConfigForm
                    proportion={4}
                    isShowAll
                    list={getFinanceInfoConfigs({
                      isDetail,
                      form,
                      accountAdvanceAmount,
                      restAdvancePayment,
                      openTaxRate,
                      handleQuickShare,
                    })}
                  />
                </Partition>
              </Flex>
            </Form>
          </Flex>
          <ReceiptFooter
            billType={BillTypeEnum.销售退货单}
            pageType={type}
            detailInfo={detailInfo}
            handleSave={handleSave}
            handleCancel={handleCancel}
            handleAdd={handleAdd}
            isCloudWarehouse={isCloudWarehouse}
            showSaveDraftBtn={!detailInfo?.extOriginalId}
            customEditBtn={
              <CheckBeforeEdit
                authId="885"
                showBtn
                closePreTab
                receiptType={BillTypeEnum.销售退货单}
                id={id}
                beforeCheckRequest={billCheckCanEditOrDeleteSaleBill}
              />
            }
            addAuthId="883"
            editAuthId="884"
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
