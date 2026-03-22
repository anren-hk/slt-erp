import { createStyles } from 'antd-style';
import {
  Flex,
  Form,
  Input,
  Modal,
  Popover,
  Radio,
  Space,
  Typography,
} from '@slt/base-ui';
import {
  CodesInputSelectModal,
  GoodsSkuDistributionType,
} from '@/components/biz';
import type { BatchChangeGoodsProps } from './useBatchChangeGoods';
import { useBatchChangeGoods } from './useBatchChangeGoods';
import { GoodsReplaceFormulaModal } from './components/goodsReplaceFormulaModal/GoodsReplaceFormulaModal';
import { enumToOptions } from '@slt/utils';
import { BatchModifiedGoodsTypeEnum } from './constants';

/**批量换商品 */
export const BatchChangeGoods = (props: BatchChangeGoodsProps) => {
  const { styles } = useStyles();
  const {
    authId,
    isLoading,
    visible,
    form,
    selectedNum,
    batchModifiedGoodsType,
    formulaInfoList,
    showModal,
    handleCancel,
    handleOk,
    handleDelFormula,
    getFormulaList,
  } = useBatchChangeGoods(props);

  const renderFormulaInfoList = () => {
    if (formulaInfoList.length) {
      return (
        <Radio.Group className={styles.radio_group}>
          {formulaInfoList.map((item) => {
            const { key, formulaName, formulaList } = item;
            return (
              <Radio key={key} value={key} className="mb-base w-full">
                <Flex align="end" gap={8} className="w-full">
                  <Flex vertical>
                    <Typography.Text className="max-w-[460px]">
                      {formulaName}
                    </Typography.Text>
                    <Popover
                      content={
                        <>
                          {formulaList?.map((item, idx) => (
                            <Flex key={idx} className="max-w-[600px] pb-xxs">
                              {item}
                            </Flex>
                          ))}
                        </>
                      }
                    >
                      <Typography.Text className="max-w-[460px] break-all text-description">
                        {formulaList?.[0]}
                        {formulaList.length > 1 ? (
                          <Typography.Text className="pl-xs text-description">
                            等{formulaList.length}个公式
                          </Typography.Text>
                        ) : null}
                      </Typography.Text>
                    </Popover>
                  </Flex>
                  <Space className="whitespace-nowrap pl-base">
                    <GoodsReplaceFormulaModal
                      formulaInfo={item}
                      reload={getFormulaList}
                    />
                    <Typography.Link
                      className="text-error"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDelFormula(key);
                      }}
                    >
                      删除
                    </Typography.Link>
                  </Space>
                </Flex>
              </Radio>
            );
          })}
        </Radio.Group>
      );
    }
    return (
      <Typography.Text className="pl-xs text-description">
        请先新增商品替换公式
      </Typography.Text>
    );
  };

  return (
    <>
      <Typography.Link onClick={showModal} authId={authId}>
        批量换商品
      </Typography.Link>
      <Modal
        type="edit"
        size="m"
        title="批量换商品"
        open={visible}
        confirmLoading={isLoading}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form enableUnsavedWarning={false} name="batchChangeGoods" form={form}>
          <Form.Item
            label="订单范围"
            name="orderRangeType"
            rules={[{ required: true, message: '请选择订单范围' }]}
            initialValue={1}
            colon
          >
            <Radio.Group>
              <Radio value={1}>
                选中的订单（
                <span className="text-error">{selectedNum}</span>）
              </Radio>
              <Radio value={2}>
                符合当前查询条件的订单（仅限待审核和异常状态）
              </Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label="替换类型"
            name="batchModifiedGoodsType"
            rules={[{ required: true, message: '请选择操作类型' }]}
            initialValue={1}
            colon
          >
            <Radio.Group options={enumToOptions(BatchModifiedGoodsTypeEnum)} />
          </Form.Item>
          {[
            BatchModifiedGoodsTypeEnum.按系统规格编码替换,
            BatchModifiedGoodsTypeEnum.按店铺规格ID替换,
          ].includes(batchModifiedGoodsType) ? (
            <>
              {batchModifiedGoodsType ===
              BatchModifiedGoodsTypeEnum.按系统规格编码替换 ? (
                <Form.Item
                  label="原规格编码"
                  name="originalSkuCodeList"
                  rules={[{ required: true, message: '原规格编码不能为空' }]}
                >
                  <CodesInputSelectModal
                    selectionType="radio"
                    codeField="goodsSkuNo"
                    codeKey="goodsSkuNo"
                    distributionTypes={[
                      GoodsSkuDistributionType.商品,
                      GoodsSkuDistributionType.分销,
                      GoodsSkuDistributionType.组合,
                    ]}
                    inputProps={{
                      placeholder: '请选择商品',
                    }}
                    disabled
                  />
                </Form.Item>
              ) : (
                <Form.Item
                  label="店铺规格ID"
                  name="originalPlatformSkuId"
                  rules={[
                    { required: true, message: '请输入订单明细店铺规格ID' },
                  ]}
                >
                  <Input placeholder="请输入订单明细店铺规格ID" />
                </Form.Item>
              )}
              <Form.Item>
                <div className="text-center text-base">替换为</div>
              </Form.Item>
              <Form.Item
                label="新规格编码"
                name="currentSkuCodeList"
                rules={[{ required: true, message: '新规格编码不能为空' }]}
              >
                <CodesInputSelectModal
                  selectionType="checkbox"
                  codeField="goodsSkuNo"
                  codeKey="id"
                  distributionTypes={[
                    GoodsSkuDistributionType.商品,
                    GoodsSkuDistributionType.分销,
                    GoodsSkuDistributionType.组合,
                  ]}
                  inputProps={{
                    placeholder: '请选择商品',
                  }}
                  disabled
                />
              </Form.Item>
            </>
          ) : null}
          {batchModifiedGoodsType ===
          BatchModifiedGoodsTypeEnum.按固定公式替换 ? (
            <Form.Item
              label={
                <>
                  <Typography.Text className="mr-base">
                    选择替换公式
                  </Typography.Text>
                  <GoodsReplaceFormulaModal reload={getFormulaList} />
                </>
              }
              name="formulaKey"
              rules={[{ required: true, message: '请选择替换公式' }]}
              layout="vertical"
              className="min-h-[144px]"
            >
              {renderFormulaInfoList()}
            </Form.Item>
          ) : null}
        </Form>
      </Modal>
    </>
  );
};

const useStyles = createStyles(({ css }) => ({
  radio_group: css`
    .ant-radio-wrapper {
      margin-inline-end: 0;
    }
  `,
}));
