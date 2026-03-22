import { useOtherInWarehouseInfo } from './hooks/useOtherInWarehouseInfo';
import { useStyles } from './otherInWarehouseAddEdit.styles';
import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import type { InventoryGoodsPriceAdjustInfoProps } from '../types';
import { getBaseInfoConfigs } from './formConfig';
import { useGetColumns } from './columns';
import { debounce } from 'lodash-es';
import { useMemo, type LegacyRef } from 'react';
import { useJudgeIsCloudWarehouse } from '@/hooks/bizHooks/useJudgeIsCloudWarehouse';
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
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

const importDesc = [
  {
    text: (
      <>
        <TypographyV2.Text className="text-primary">
          规格编码、数量必填；
        </TypographyV2.Text>
        <TypographyV2.Text>成本单价、备注可选填</TypographyV2.Text>
      </>
    ),
  },
  {
    text: (
      <>
        <TypographyV2.Text>
          成本单价未填写时，默认取仓库成本价；备注超过200字时，将自动截取
        </TypographyV2.Text>
      </>
    ),
  },
  {
    text: `最多支持导入${maxBillDetailRows}条`,
  },
];

/** 单据 */
export const OtherInWarehouseInfo = (
  props: Pick<InventoryGoodsPriceAdjustInfoProps, 'type' | 'id'>,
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
    checkAddGoodsMaxNumRule,
    departmentOptions,
    handleDeleteRow,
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
  } = useOtherInWarehouseInfo({
    ...props,
    getWarehouseIsCloud,
  });
  const { billStatus } = detailInfo || {};

  const { styles } = useStyles();

  const { columns: tableColumns } = useGetColumns({
    isDetail,
    isEdit,
    isQimenOrder,
    handleDelete,
    handleBatchModify,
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

  const { getAllRowRevealWhileEditing } = useCostAuthContext();

  const summaryData = useMemo(() => {
    return [
      {
        key: 'num',
      },
      {
        key: 'totalCostAmount',
        needDecimals: 2,
        costVisible: getAllRowRevealWhileEditing(dataSource ?? [], 'uid'),
      },
    ];
  }, [dataSource, getAllRowRevealWhileEditing]);

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              id={!isDetail ? 'OtherInWarehouseInfo' : ''}
              name="OtherInWarehouseInfo"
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
                            billType={BillTypeEnum.其他入库单}
                            title="导入其他入库单"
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
                        columns={tableColumns}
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
            </Form>
          </Flex>
          {/* 单据footer */}
          <ReceiptFooter
            billType={BillTypeEnum.其他入库单}
            pageType={type}
            detailInfo={detailInfo}
            handleCancel={handleReceiptCancel}
            handleSave={handleReceiptSave}
            handleAdd={handleReceiptAdd}
            isCloudWarehouse={isCloudWarehouse}
            showSaveDraftBtn={!detailInfo?.inExtOriginalId}
            customEditBtn={
              <CheckBeforeEdit
                authId={authIdsMap.otherInWarehouse.edit}
                showBtn
                closePreTab
                receiptType={BillTypeEnum.其他入库单}
                id={id}
                beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
              />
            }
            addAuthId={authIdsMap.otherInWarehouse.add}
            editAuthId={authIdsMap.otherInWarehouse.edit}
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

export default OtherInWarehouseInfo;
