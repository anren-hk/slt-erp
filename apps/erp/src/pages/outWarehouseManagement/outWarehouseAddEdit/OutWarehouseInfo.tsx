import { useMemo, type LegacyRef } from 'react';
import { debounce } from 'lodash-es';
import {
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
  Partition,
  Row,
  Spin,
  Typography,
  type RcTableReference,
} from '@slt/base-ui';
import type { OutWarehouseInfoProps, SaleBillDetailDTO } from '../types';
import { useGetColumns } from './columns';
import {
  getBaseInfoConfigs,
  getExpressInfoConfigs,
  getFinanceInfoConfigs,
} from './formConfig';
import { useOutWarehouseInfo } from './hooks/useOutWarehouseInfo';
import { useStyles } from './outWarehouseAddEdit.styles';
import { billCheckCanEditOrDeleteSaleBill } from '@slt/services';
import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import { checkAddGoodsMaxNumRule } from '@/hooks/bizHooks';
import { maxBillDetailRows } from '@/constants/bill';
import { useJudgeIsCloudWarehouse } from '@/hooks/bizHooks/useJudgeIsCloudWarehouse';

export const OutWarehouseInfo = (props: OutWarehouseInfoProps) => {
  const { styles } = useStyles();
  const { isCloudWarehouse, getWarehouseIsCloud } = useJudgeIsCloudWarehouse();
  const {
    isDetail,
    isEdit,
    isQimenOrder,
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
    departmentOptions,
    totalInfo,
    isLoading,
    saveLoading,
    saveDraftLoading,
    businessType,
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
    checkBeforeClick,
    getImportGoodsList,
    getPriceByFormula,
  } = useOutWarehouseInfo({
    ...props,
    getWarehouseIsCloud,
  });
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

  const columns = useGetColumns({
    isDetail,
    isEdit,
    isQimenOrder,
    expandColumn,
    handleDelete,
    handleMarkGift,
    businessType,
    openTaxRate,
    handleBatchModify,
    form,
    getPriceByFormula,
  });

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              id={
                !isDetail
                  ? 'outWarehouseInfoForm'
                  : 'outWarehouseInfoFormDetail'
              }
              name="outWarehouseInfoForm"
              className="w-full"
              labelWidth={80}
              form={form}
              initialValues={detailInfo}
              onValuesChange={onValuesChange}
              disabled={isDetail}
            >
              <Flex vertical gap={12}>
                <Partition title="基本信息" className="relative">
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
                            <ImportGoodsModal
                              needCheckTax
                              billType={BillTypeEnum.销售出库单}
                              title="导入销售出库单"
                              importDesc={importDesc}
                              selectedNum={dataSource?.length}
                              maxNum={maxBillDetailRows}
                              getImportGoodsList={getImportGoodsList}
                            />
                          </Flex>
                        </Condition>

                        <ReceiptGoodsEditableTable<SaleBillDetailDTO>
                          id="outWarehouseInfoEditableTable"
                          rowKey="uid"
                          ref={
                            editableTableRef as unknown as
                              | LegacyRef<RcTableReference>
                              | undefined
                          }
                          resizableHeader
                          columnsSetting
                          pagination={false}
                          columns={columns}
                          dataSource={dataSource}
                          loading={isLoading}
                          scroll={{ y: 500 }}
                          summaryData={totalInfo}
                          virtual
                          showIndex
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
                      businessType,
                      openTaxRate,
                      handleQuickShare,
                    })}
                  />
                </Partition>
              </Flex>
            </Form>
          </Flex>
          <ReceiptFooter
            billType={BillTypeEnum.销售出库单}
            pageType={type}
            detailInfo={detailInfo}
            handleSave={handleSave}
            handleCancel={handleCancel}
            handleAdd={handleAdd}
            showSaveDraftBtn={!detailInfo?.extOriginalId}
            isCloudWarehouse={isCloudWarehouse}
            customEditBtn={
              <CheckBeforeEdit
                authId="785"
                showBtn
                closePreTab
                receiptType={BillTypeEnum.销售出库单}
                id={id}
                beforeCheckRequest={billCheckCanEditOrDeleteSaleBill}
              />
            }
            addAuthId="784"
            editAuthId="785"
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
