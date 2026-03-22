import {
  Condition,
  Form,
  InputNumber,
  Modal,
  Radio,
  Typography,
} from '@slt/base-ui';
import {
  CalculatePriceInput,
  CalculatePriceInputBasicPrice,
} from '@slt/biz-ui';
import { maxInputPrice } from '@slt/utils';
import { UpdateType, type BatchModifyPriceProps } from '../../../types';
import { useBatchModifyPrice } from './useBatchModifyPrice';

const initialValue = {
  basicPrice: 1,
  percentage: 100,
  operator: 1,
  fixedValue: 0,
};

/**
 * 分销价格设置，批量/单行修改价格弹窗
 */
export const BatchModifyPrice = (props: BatchModifyPriceProps) => {
  const { sceneType, renderTrigger } = props;
  const {
    updateType,
    visible,
    form,
    priceTypeOptions,
    calculateOptions,
    batchEditSpecialPriceLoading,
    showModal,
    handleOk,
    handleCancel,
  } = useBatchModifyPrice(props);

  return (
    <>
      {renderTrigger ? (
        renderTrigger(showModal)
      ) : (
        <Typography.Text
          onClick={showModal}
          className="px-sm py-[5px]"
          authId="149"
        >
          修改价格
        </Typography.Text>
      )}
      <Modal
        type="edit"
        size="m"
        title="修改价格"
        open={visible}
        onCancel={handleCancel}
        onOk={handleOk}
        okButtonProps={{
          loading: batchEditSpecialPriceLoading,
        }}
      >
        <Form
          enableUnsavedWarning={false}
          name="batchModifyPrice"
          form={form}
          labelWidth={70}
        >
          <Form.Item label=" " name="updateType" initialValue={1}>
            <Radio.Group>
              <Radio value={UpdateType.DirectModify}>直接修改</Radio>
              <Radio value={UpdateType.FormulaModify}>公式修改</Radio>
            </Radio.Group>
          </Form.Item>
          {updateType === UpdateType.DirectModify ? (
            <>
              <Form.Item
                label="特殊价"
                name="specialPrice"
                rules={
                  sceneType === 'row'
                    ? [{ required: true, message: '请输入特殊价' }]
                    : undefined
                }
                wrapperCol={{ span: 12 }}
              >
                <InputNumber
                  className="w-full"
                  min={0}
                  step={0.1}
                  precision={2}
                  max={maxInputPrice}
                  placeholder={`请输入特殊价${sceneType === 'batch' ? '，为空视为不修改' : ''}`}
                />
              </Form.Item>
              <Condition visible={sceneType !== 'colBatch'}>
                <Form.Item
                  label="特殊折扣"
                  name="discountPrice"
                  wrapperCol={{ span: 12 }}
                >
                  <InputNumber
                    className="w-full"
                    min={0.01}
                    max={1}
                    step={0.1}
                    precision={2}
                    placeholder={`请输入，范围0.01-1，0.9为9折${sceneType === 'batch' ? '，为空视为不修改' : ''}`}
                  />
                </Form.Item>
              </Condition>
            </>
          ) : (
            <Form.Item
              label="特殊价="
              name="calculation"
              initialValue={initialValue}
            >
              <CalculatePriceInput
                priceTypeOptions={priceTypeOptions}
                calculateOptions={calculateOptions}
                defaultBasicPrice={CalculatePriceInputBasicPrice.基础分销价}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
};
