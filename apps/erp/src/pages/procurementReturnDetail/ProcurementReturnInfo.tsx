import {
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
import { maxBillDetailRows } from '@/constants/bill';
import { checkAddGoodsMaxNumRule } from '@/hooks/bizHooks';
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
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import { billCheckCanEditOrDeletePurchaseBill } from '@slt/services';
import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import { debounce } from 'lodash-es';
import { useMemo } from 'react';
import type { ProcurementReturnInfoProps } from '../procurementReturnMgmt/types';
import { useGetColumns } from './columns';
import { AddGoodsSkuFromInWarehouseOrder } from './components/addGoodsSkuFromInWarehouseOrder/AddGoodsSkuFromInWarehouseOrder';
import {
  getFinanceInfoConfigs,
  getReceiveInfoConfigs,
  useGetBaseInfoConfigs,
} from './formConfig';
import { useProcurementReturnInfo } from './hooks/useProcurementReturnInfo';
import { useStyles } from './ProcurementReturnAddEdit.styles';
import { useJudgeIsCloudWarehouse } from '@/hooks/bizHooks/useJudgeIsCloudWarehouse';

export const ProcurementReturnInfo = (props: ProcurementReturnInfoProps) => {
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
    expandColumn,
    detailInfo,
    detailLoading,
    departmentOptions,
    saveLoading,
    saveDraftLoading,
    rules,
    openTaxRate,
    onRowDataChange,
    onSelectedGoods,
    onAddGoodsFromGoodsModal,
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
    checkAfterSelected,
    getImportGoodsList,
    calcSummaryData,
    goPriorityOfPriceValue,
    getPriceByFormula,
    batchUpdateActualStock,
  } = useProcurementReturnInfo({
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
    expandColumn,
    form,
    goPriorityOfPriceValue,
    handleDelete,
    handleMarkGift,
    handleBatchModify,
    getPriceByFormula,
  });

  const baseInfoConfigs = useGetBaseInfoConfigs({
    isEdit,
    isQimenOrder,
    billNoRepeatRef,
    departmentOptions,
    getWarehouseIsCloud,
  });

  /***合计信息 */
  const summaryData = useMemo(() => {
    return calcSummaryData(dataSource);
  }, [calcSummaryData, dataSource]);

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              enableUnsavedWarning
              id={
                !isDetail
                  ? 'procurementReturnInfoForm'
                  : 'procurementReturnInfoDetail'
              }
              name="procurementReturnInfoForm"
              className="w-full"
              labelWidth={80}
              form={form}
              initialValues={detailInfo}
              onValuesChange={onValuesChange}
              disabled={isDetail}
            >
              <Flex vertical className="h-full">
                <Partition title="基本信息" className="relative">
                  <ConfigForm proportion={4} isShowAll list={baseInfoConfigs} />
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
                              extraParams={{
                                enable: EnableGoodsEnum.启用,
                              }}
                              distributionTypes={[
                                GoodsSkuDistributionType.商品,
                                GoodsSkuDistributionType.组合,
                              ]}
                              needSubGoodsList
                              trigger={(onClick) => (
                                <LinkButton
                                  sceneType="add"
                                  onClick={() => checkBeforeClick(onClick)}
                                >
                                  添加商品
                                </LinkButton>
                              )}
                              onOk={onAddGoodsFromGoodsModal}
                              onModalCanClose={(list) =>
                                checkAfterSelected(list?.length)
                              }
                              limitSelectedProducts={checkAddGoodsMaxNumRule}
                            />
                            <AddGoodsSkuFromInWarehouseOrder
                              form={form}
                              onOk={(list, cb) =>
                                onSelectedGoods(list, { isFromBill: true }, cb)
                              }
                              selectedNum={dataSource?.length}
                              maxNum={maxBillDetailRows}
                              beforeTrigger={() =>
                                Promise.resolve(checkBeforeClick())
                              }
                            />
                            <ImportGoodsModal
                              needCheckTax
                              billType={BillTypeEnum.采购退货单}
                              title="导入采购退货单"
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
                          id="procurementReturnInfoEditableTable"
                          rowKey="uid"
                          ref={editableTableRef}
                          resizableHeader
                          columnsSetting
                          enableScrollOptimization
                          pagination={false}
                          columns={columns}
                          summaryData={summaryData}
                          dataSource={dataSource}
                          scroll={{ y: 500 }}
                          virtual
                          showIndex
                          handleSave={debounce((row, data, changed) => {
                            return onRowDataChange(row, data, changed);
                          }, 200)}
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
                    })}
                  />
                </Partition>
                <Partition
                  title={
                    <SysTooltip title="收货信息默认取资料-供应商管理中的默认收件信息，仓库为云仓时，必填">
                      收货信息
                    </SysTooltip>
                  }
                  className="mt-xs flex-1"
                >
                  <ConfigForm
                    proportion={4}
                    isShowAll
                    list={getReceiveInfoConfigs({
                      isDetail,
                      isCloudWarehouse,
                    })}
                  />
                </Partition>
              </Flex>
            </Form>
          </Flex>
          <ReceiptFooter
            billType={BillTypeEnum.采购退货单}
            pageType={type}
            detailInfo={detailInfo}
            handleSave={handleSave}
            handleCancel={handleCancel}
            handleAdd={handleAdd}
            isCloudWarehouse={isCloudWarehouse}
            showSaveDraftBtn={!detailInfo?.extOriginalId}
            customEditBtn={
              <CheckBeforeEdit
                authId="918"
                showBtn
                closePreTab
                receiptType={BillTypeEnum.采购退货单}
                id={id}
                beforeCheckRequest={billCheckCanEditOrDeletePurchaseBill}
              />
            }
            addAuthId="916"
            editAuthId="918"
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
        <Spin className="flex h-full w-full items-center justify-center bg-white" />
      )}
    </Flex>
  );
};
