import {
  Checkbox,
  Flex,
  Form,
  Modal,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import { debounce } from 'lodash-es';
import { idValue, useEditGoodsGroupInfo } from './useEditGoodsGroupInfo';
import { PrintItemControl } from '../../../components/PrintItemControl';
import { recommendGoodsGroupList } from '../../../constants';

export const EditGoodsGroupInfo = () => {
  const {
    inputRef,
    form,
    visible,
    goodsDetailInfo,
    goodsCustomField,
    loading,
    handleAddItem,
    showModal,
    handleOk,
    handleCancel,
    onInput,
    checkPrintItemIsAdded,
    afterOpenChange,
  } = useEditGoodsGroupInfo();

  return (
    <span
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <Typography.Link onClick={showModal}>编辑</Typography.Link>
      <Modal
        type="edit"
        size="l"
        title="商品明细打印项"
        destroyOnClose
        open={visible}
        confirmLoading={loading}
        onCancel={handleCancel}
        onOk={handleOk}
        afterOpenChange={afterOpenChange}
      >
        <Flex>
          <Form
            enableUnsavedWarning={false}
            form={form}
            name="editGoodsGroupInfo"
            autoComplete="off"
            className="w-[320px]"
          >
            <div>设置快递单自定义区域商品明细打印项</div>
            <div
              className="mb-xs mt-xxs h-[343px] w-full select-none rounded-sm border border-solid border-primary p-xs outline-none"
              contentEditable="true"
              id={idValue}
              ref={inputRef}
              onInput={debounce(onInput, 300)}
            />
            <Form.Item
              name="summarySkuNum"
              style={{ marginBottom: 0 }}
              valuePropName="checked"
            >
              <Checkbox>
                相同规格编码的商品汇总打印
                <SysTooltip title="订单包含多个相同商品时，该商品只打印一次，数量累加" />
              </Checkbox>
            </Form.Item>
            {/* <Form.Item
              label="组合商品打印"
              name="b"
              initialValue={1}
              style={{ marginBottom: 0 }}
            >
              <Radio.Group
                options={[
                  { label: '打印组合商品', value: 1 },
                  { label: '打印单品', value: 2 },
                ]}
              />
            </Form.Item>
            <Form.Item label="" name="c" style={{ marginBottom: 0 }}>
              <Checkbox>赠品不打印</Checkbox>
            </Form.Item>
            <Form.Item
              label=""
              name="e"
              className=""
              style={{ marginBottom: 0 }}
            >
              <Checkbox>
                <Flex align="center">
                  商品明细超过
                  <Form.Item
                    label=""
                    name="f"
                    className="mx-xxs"
                    style={{ marginBottom: 0 }}
                    initialValue={5}
                    rules={[
                      {
                        required: true, 
                        message: '请输入',
                      },
                    ]}
                  >
                    <InputNumber precision={0} min={1} style={{ width: 80 }} />
                  </Form.Item>
                  条时，打印到下一页
                </Flex>
              </Checkbox>
            </Form.Item> */}
          </Form>
          <div className="ml-sm flex-1">
            <div className="mb-xxs">推荐组合</div>
            <Flex className="w-full" wrap gap="small">
              <PrintItemControl
                className="!mb-0 !w-[180px]"
                list={recommendGoodsGroupList}
                onClickPrintItem={(obj) => handleAddItem(true, obj)}
              />
            </Flex>
            <div className="mb-xxs mt-sm">商品明细</div>
            <Flex className="w-full" wrap gap="small">
              <PrintItemControl
                className="!mb-0 !w-[130px]"
                list={goodsDetailInfo?.fieldList}
                onClickPrintItem={(obj) => handleAddItem(false, obj)}
                checkPrintItemIsAdded={checkPrintItemIsAdded}
              />
            </Flex>
            <div className="mb-xxs mt-sm">{goodsCustomField?.title}</div>
            <Flex className="w-full" wrap gap="small">
              <PrintItemControl
                className="!mb-0 !w-[130px]"
                list={goodsCustomField?.fieldList}
                onClickPrintItem={(obj) => handleAddItem(false, obj)}
                checkPrintItemIsAdded={checkPrintItemIsAdded}
              />
            </Flex>
          </div>
        </Flex>
      </Modal>
    </span>
  );
};
