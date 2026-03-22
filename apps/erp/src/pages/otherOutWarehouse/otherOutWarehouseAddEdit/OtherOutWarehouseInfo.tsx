import { useOtherOutWarehouseInfo } from './hooks/useOtherOutWarehouseInfo';
import { useStyles } from './otherOutWarehouseAddEdit.styles';

import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';

import type { InventoryGoodsPriceAdjustInfoProps } from '../types';
import { formTakeDeliveryColumns, getBaseInfoConfigs } from './formConfig';
import { useGetColumns } from './columns';

import { debounce } from 'lodash-es';
import { useMemo, type LegacyRef } from 'react';

import {
  GoodsSkuDistributionType,
  SaveFailedReasonModal,
  ReceiptWatermark,
  AddGoodsSkuModal,
  ReceiptFooter,
  CheckBeforeEdit,
  ImportGoodsModal,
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
  TypographyV2,
  type RcTableReference,
} from '@slt/base-ui';
import { billTransferBillCheckDeleteOrUpdate } from '@slt/services';
import { authIdsMap } from '@/constants/authIds';
import { maxBillDetailRows } from '@/constants/bill';
import { useJudgeIsCloudWarehouse } from '@/hooks/bizHooks/useJudgeIsCloudWarehouse';

const importDesc = [
  {
    text: (
      <>
        <TypographyV2.Text className="text-primary">
          规格编码、数量必填；
        </TypographyV2.Text>
        <TypographyV2.Text>
          备注可选填，超过200字时，将自动截取
        </TypographyV2.Text>
      </>
    ),
  },
  {
    text: `最多支持导入${maxBillDetailRows}条`,
  },
];

/** 单据 */
export const OtherOutWarehouseInfo = (
  props: InventoryGoodsPriceAdjustInfoProps,
) => {
  const { isCloudWarehouse, getWarehouseIsCloud } = useJudgeIsCloudWarehouse();
  const {
    isDetail,
    isEdit,
    isQimenOrder,
    type,
    id,
    form,
    rules,
    detailInfo,
    detailLoading,
    dataSource,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    addressReceiverCascaderRef,
    checkAddGoodsMaxNumRule,
    departmentOptions,
    getImportGoodsList,
    checkBeforeClick,
    checkAfterSelected,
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
    handleDeleteRow,
  } = useOtherOutWarehouseInfo({
    ...props,
    getWarehouseIsCloud,
  });
  const { billStatus } = detailInfo || {};

  const { styles } = useStyles();
  const { columns, summaryData } = useGetColumns({
    isDetail,
    isEdit,
    isQimenOrder,
    handleDelete,
  });

  const formBasicColumns = useMemo(() => {
    return getBaseInfoConfigs({
      isEdit,
      isQimenOrder,
      billNoRepeatRef,
      departmentOptions,
      getWarehouseIsCloud,
    });
  }, [
    billNoRepeatRef,
    departmentOptions,
    isEdit,
    isQimenOrder,
    getWarehouseIsCloud,
  ]);

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              id={!isDetail ? 'OtherOutWarehouseInfo' : ''}
              name="OtherOutWarehouseInfo"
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
                        <Flex className="mb-xs" vertical={false} gap={12}>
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
                                <LinkButton
                                  sceneType="add"
                                  onClick={() => checkBeforeClick(onClick)}
                                >
                                  添加商品
                                </LinkButton>
                              );
                            }}
                            onOk={(list) => {
                              void onSelectedGoods(list);
                            }}
                            onModalCanClose={(list) =>
                              checkAfterSelected(list?.length)
                            }
                            limitSelectedProducts={checkAddGoodsMaxNumRule}
                          />
                          <ImportGoodsModal
                            billType={BillTypeEnum.其他出库单}
                            title="导入其他出库单"
                            importDesc={importDesc}
                            selectedNum={dataSource?.length}
                            maxNum={maxBillDetailRows}
                            getImportGoodsList={getImportGoodsList}
                            beforeTrigger={checkBeforeClick}
                          />
                          <LinkButton
                            sceneType="delete"
                            onClick={handleDeleteRow}
                          >
                            清空
                          </LinkButton>
                        </Flex>
                      </Condition>
                      <EditableTable
                        id="inventoryCheckInfoEditableTable"
                        rowKey="uid"
                        ref={
                          editableTableRef as unknown as LegacyRef<RcTableReference>
                        }
                        resizableHeader
                        virtual
                        columnsSetting
                        pagination={false}
                        columns={columns}
                        dataSource={dataSource}
                        scroll={{ y: 500 }}
                        rowClassName={tableRowClassName}
                        handleSave={debounce(onRowDataChange, 200)}
                        onBatchModify={handleBatchModify}
                        summaryData={summaryData}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Partition>

              <Partition title="收件信息" className="relative">
                <ConfigForm
                  proportion={4}
                  isShowAll
                  list={formTakeDeliveryColumns({
                    addressReceiverCascaderRef,
                  })}
                />
              </Partition>
            </Form>
          </Flex>
          {/* 单据footer */}
          <ReceiptFooter
            billType={BillTypeEnum.其他出库单}
            pageType={type}
            detailInfo={detailInfo}
            handleCancel={handleReceiptCancel}
            handleSave={handleReceiptSave}
            isCloudWarehouse={isCloudWarehouse}
            handleAdd={handleReceiptAdd}
            showSaveDraftBtn={!detailInfo?.outExtOriginalId}
            customEditBtn={
              <CheckBeforeEdit
                authId={authIdsMap.otherOutWarehouse.edit}
                showBtn
                closePreTab
                receiptType={BillTypeEnum.其他出库单}
                id={id}
                beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
              />
            }
            addAuthId={authIdsMap.otherOutWarehouse.add}
            editAuthId={authIdsMap.otherOutWarehouse.edit}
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

export default OtherOutWarehouseInfo;
