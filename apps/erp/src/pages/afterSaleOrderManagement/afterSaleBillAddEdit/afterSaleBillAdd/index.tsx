import { useCallback, useMemo } from 'react';
import {
  Flex,
  Form,
  Partition,
  ConfigForm,
  Checkbox,
  Button,
  Typography,
  EditableTable,
  Row,
  Col,
  FullSpin,
  LinkButton,
  Modal,
} from '@slt/base-ui';
import { useAfterInfoLogic } from '../hooks/useAfterInfoLogic';
import { debounce } from 'lodash-es';
import { AddGoodsSkuFromOrderModal } from '../../components/selectOrderOrGoods';
import { AfterSalesBusinessType, CreateBusinessType } from '@slt/utils';
import { AfterSalesBusinessTypeLabels } from '../../types';
import { AddressRecognition } from '@/components/biz';
import { useActions } from '@/store/system';
import { getSubmitText } from '../../utils';
import { ReceiverInfoSelectOptions } from '../../constants';

type AppProps = {
  message?: string;
};

const App: React.FC<AppProps> = () => {
  const { closeAndRefreshPrevTab } = useActions();
  const saveAndPublishCloudWarehouseText = '保存并推送云仓';
  const {
    getOrderAddBaseInfoConfigs,
    getOrderAddOthersConfigs,
    getAmountConfigs,
    form,
    onValuesChange,
    dataSource,
    saleOrderId,
    columns,
    afterSaleType,
    onSelectGoods,
    onRowDataChange,
    editableTableRef,
    handleSave,
    setSaveAfterAutoConfirm,
    saveAfterAutoConfirm,
    autoNext,
    setAutoNext,
    selectedKeys,
    setSelectedKeys,
    submitLoading,
    initLoading,
    removeGoods,
    handleAddressRecognitionEcho,
    formValues,
    isCloudWarehouse,
    exchangeLoading,
    receiverInfo,
    createBusinessType,
    returnLogisticsNo,
  } = useAfterInfoLogic();
  const renderTableAction = useCallback(() => {
    return (
      <Flex>
        <AddGoodsSkuFromOrderModal
          title="选择订单商品"
          onSelectedGoodsChange={(v) => {
            onSelectGoods(v);
          }}
          mainTableOptions={{
            show: false,
            defaultCheckedKeys: saleOrderId ? [saleOrderId] : [],
            rowSelectionType: 'radio',
          }}
          subTableOptions={{
            show: true,
            defaultCheckedKeys: dataSource?.map((item) => item.id),
            rowSelectionType: 'checkbox',
          }}
          trigger={
            <LinkButton sceneType="add">
              添加
              {AfterSalesBusinessTypeLabels[afterSaleType]}
              商品
            </LinkButton>
          }
        />
      </Flex>
    );
  }, [onSelectGoods, saleOrderId, dataSource, afterSaleType]);

  /**其他信息 */
  const renderOtherFormItem = useCallback(() => {
    const isNewReceiverInfo =
      receiverInfo === ReceiverInfoSelectOptions.使用新收件人信息;
    return [AfterSalesBusinessType.换货, AfterSalesBusinessType.补发].includes(
      afterSaleType,
    ) && isNewReceiverInfo ? (
      <Row>
        <Col span={18} className="px-xs">
          <ConfigForm
            proportion={3}
            isShowAll
            list={getOrderAddOthersConfigs}
          />
        </Col>
        <Col span={6} className="px-xs">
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
        </Col>
      </Row>
    ) : (
      <ConfigForm proportion={4} isShowAll list={getOrderAddOthersConfigs} />
    );
  }, [afterSaleType, getOrderAddOthersConfigs, handleAddressRecognitionEcho]);

  //展示推送云仓按钮
  const showQimenSaveButton = useMemo(() => {
    let text = '保存并推送供应商';
    /**
     * 分销、代销，且是奇门：
	    1. 退货退款、换货、拒收退货：
		  1. 仓库是云仓时
      展示推送云仓
     */
    if (
      formValues?.qiMenSupplierFlag &&
      isCloudWarehouse &&
      (afterSaleType === AfterSalesBusinessType.退货 ||
        afterSaleType === AfterSalesBusinessType.拒收退货 ||
        afterSaleType === AfterSalesBusinessType.换货)
    ) {
      text = saveAndPublishCloudWarehouseText;
    }
    /**
     * 分销、代销，且是奇门：
	    1. 退货退款、换货、拒收退货：
		  1. 仓库是非云仓时
      展示保存
     */
    if (
      formValues?.qiMenSupplierFlag &&
      !isCloudWarehouse &&
      (afterSaleType === AfterSalesBusinessType.退货 ||
        afterSaleType === AfterSalesBusinessType.拒收退货 ||
        afterSaleType === AfterSalesBusinessType.换货)
    ) {
      text = '保存';
    }
    /***
     * * 分销、代销，且是奇门：
     * 1. 补发、退款：一直都是保存
     */
    if (
      formValues?.qiMenSupplierFlag &&
      (afterSaleType === AfterSalesBusinessType.补发 ||
        afterSaleType === AfterSalesBusinessType.退款)
    ) {
      text = '保存';
    }
    return text;
  }, [afterSaleType, formValues, isCloudWarehouse]);

  return (
    <Flex vertical className="h-full w-full">
      <Form
        autoFocusField
        form={form}
        onValuesChange={onValuesChange}
        id="orderAdd"
        labelAlign="right"
        className="mb-[48px] h-full w-full"
        labelWidth={88}
        loading={submitLoading}
        initialValues={{
          afterSaleType: AfterSalesBusinessType.退货,
        }}
      >
        <Flex vertical gap={8}>
          <Partition title="订单信息">
            <ConfigForm
              proportion={4}
              isShowAll
              list={getOrderAddBaseInfoConfigs}
            />
          </Partition>
          <Partition title="其他信息">{renderOtherFormItem()}</Partition>
          <Partition title="商品信息" loading={exchangeLoading}>
            <Flex className="mb-sm w-full gap-sm" justify="space-between">
              <Flex gap={12}>
                {renderTableAction()}
                <LinkButton
                  sceneType="delete"
                  onClick={() => removeGoods(selectedKeys)}
                >
                  删除
                </LinkButton>
              </Flex>
              <Flex align="center">
                <Typography.Text type="secondary">商品总件数：</Typography.Text>
                <Typography.Text>
                  {dataSource
                    ? dataSource?.reduce(
                        (sum, item) => sum + (Number(item.applyNum) || 0),
                        0,
                      )
                    : 0}
                </Typography.Text>
              </Flex>
            </Flex>
            <Form.Item
              label={null}
              name="saleReturnOrderDetailRequests"
              wrapperCol={{ flex: 1 }}
              dependencies={['afterSaleType']}
              rules={[
                {
                  validator: (_, list) => {
                    if (!list?.length) {
                      return Promise.reject(new Error('请至少添加一个商品'));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <EditableTable
                columnsSetting
                resizableHeader
                showIndex
                id="afterSaleBillAddEditGoodsInfoTable"
                showPopoverFormItem
                rowKey="id"
                loading={false}
                ref={editableTableRef}
                columns={columns}
                dataSource={dataSource}
                pagination={false}
                rowSelection={{
                  type: 'checkbox',
                  selectedRowKeys: selectedKeys,
                  onChange: (selectedRowKeys) => {
                    setSelectedKeys(selectedRowKeys as string[]);
                  },
                }}
                className="min-h-full"
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                // @ts-ignore
                handleSave={debounce(onRowDataChange, 200)}
                scroll={{ y: 300, x: '100%' }}
              />
            </Form.Item>
          </Partition>
          {afterSaleType !== AfterSalesBusinessType.补发 ? (
            <Partition title="金额信息">
              <ConfigForm proportion={4} isShowAll list={getAmountConfigs} />
            </Partition>
          ) : null}
        </Flex>

        <Flex
          justify="space-between"
          gap={8}
          className="fixed bottom-0 left-[60px] right-0 z-10 border-t border-solid border-t-fill bg-white p-sm"
        >
          <Flex align="center" gap={8}>
            <Checkbox
              checked={autoNext}
              onChange={(v) => setAutoNext(v.target.checked)}
            >
              继续创建下一个
            </Checkbox>
            <Checkbox
              checked={saveAfterAutoConfirm}
              onChange={(v) => setSaveAfterAutoConfirm(v.target.checked)}
            >
              保存后自动审核
            </Checkbox>
          </Flex>
          <Flex gap={8}>
            <Button size="large" onClick={() => closeAndRefreshPrevTab()}>
              取消
            </Button>
            {getSubmitText(formValues?.businessType)?.includes(
              'saveAndConfirmReceiveGoods',
            ) &&
            (afterSaleType === AfterSalesBusinessType.退货 ||
              afterSaleType === AfterSalesBusinessType.拒收退货 ||
              afterSaleType === AfterSalesBusinessType.换货) ? (
              <Button
                size="large"
                type={isCloudWarehouse ? 'primary' : 'default'}
                onClick={debounce(
                  () =>
                    handleSave(
                      isCloudWarehouse
                        ? 'saveAfterAutoSubmitSupplier'
                        : 'saveAfterAutoConfirmReceipt',
                    ),
                  200,
                )}
              >
                {isCloudWarehouse
                  ? saveAndPublishCloudWarehouseText
                  : '保存并确认收货'}
              </Button>
            ) : null}
            {getSubmitText(formValues?.businessType)?.includes(
              'saveAndPushSupplier',
            ) ? (
              <Button
                size="large"
                type="primary"
                onClick={() => handleSave('saveAfterAutoSubmitSupplier')}
              >
                {showQimenSaveButton}
              </Button>
            ) : null}
            {!getSubmitText(formValues?.businessType)?.includes(
              'saveAndPushSupplier',
            ) &&
            (!isCloudWarehouse ||
              (isCloudWarehouse &&
                (afterSaleType === AfterSalesBusinessType.补发 ||
                  afterSaleType === AfterSalesBusinessType.退款))) ? (
              <Button
                size="large"
                type="primary"
                onClick={debounce(() => handleSave(), 200)}
                loading={false}
              >
                保存
              </Button>
            ) : null}
            {/* 仅退款推送云仓 */}
            {afterSaleType === AfterSalesBusinessType.退款 &&
            (createBusinessType === CreateBusinessType.普通 ||
              (createBusinessType === CreateBusinessType.分销 &&
                formValues?.qiMenSupplierFlag)) &&
            returnLogisticsNo &&
            isCloudWarehouse ? (
              <Button
                size="large"
                type="primary"
                onClick={debounce(() => {
                  form?.validateFields().then(() => {
                    Modal.confirm({
                      title: '保存并推送云仓',
                      content:
                        '仅退款售后单推送云仓时，售后类型将自动更改为拒收退货',
                      onOk: () => handleSave('saveAfterAutoPushCloudWarehouse'),
                    });
                  });
                }, 200)}
                loading={false}
              >
                保存并推送云仓
              </Button>
            ) : null}
          </Flex>
        </Flex>
      </Form>
      <FullSpin spinning={initLoading} />
    </Flex>
  );
};

export default App;
