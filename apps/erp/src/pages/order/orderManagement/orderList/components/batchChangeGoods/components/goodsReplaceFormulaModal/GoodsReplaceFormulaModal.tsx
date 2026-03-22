import { useMemo } from 'react';
import { Flex, Form, Input, Modal, Radio, Typography } from '@slt/base-ui';
import { useGoodsReplaceFormulaModal } from './useGoodsReplaceFormulaModal';
import { FormulaGroupList } from './FormulaGroupList';
import type {
  FormulaGroupListDTO,
  GoodsReplaceFormulaModalProps,
} from '../../types';
import { enumToOptions } from '@slt/utils';
import { FormulaTypeEnum } from '../../constants';

/**商品替换公式 */
export const GoodsReplaceFormulaModal = (
  props: GoodsReplaceFormulaModalProps,
) => {
  const {
    isAdd,
    form,
    visible,
    formulaType,
    detailList,
    showModal,
    handleCancel,
    handleOk,
    onAddFormula,
    onDelFormula,
    onUpdateFormula,
    onFormulaTypeChange,
  } = useGoodsReplaceFormulaModal(props);

  const extraNode = useMemo(() => {
    return (
      <>
        <>
          公式格式为：
          <Typography.Text className="text-success">
            规格编码1+规格编码2*2=规格编码3*3,规格编码1=规格编码2+规格编码4*2
          </Typography.Text>
          （等号“=”左边为被替换的商品，右边为新的要添加的商品）；
        </>
        <Flex>如果同时替换多个商品公式,不同公式使用逗号分隔。</Flex>
      </>
    );
  }, []);

  return (
    <>
      <Typography.Link onClick={showModal}>
        {isAdd ? '新增商品替换公式' : '修改'}
      </Typography.Link>
      <Modal
        type="edit"
        size="l"
        title={isAdd ? '新增商品替换公式' : '编辑商品替换公式'}
        open={visible}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form
          enableUnsavedWarning={false}
          name="goodsReplaceFormula"
          form={form}
        >
          <Form.Item
            label="公式名称"
            name="formulaName"
            rules={[
              { required: true, whitespace: true, message: '请输入公式名称' },
            ]}
          >
            <Input placeholder="请输入公式名称" maxLength={50} />
          </Form.Item>
          <Form.Item
            label="替换公式"
            name="formulaType"
            rules={[{ required: true, message: '请选择替换公式' }]}
            initialValue={FormulaTypeEnum.选择商品录入}
          >
            <Radio.Group
              options={enumToOptions(FormulaTypeEnum)}
              onChange={onFormulaTypeChange}
            />
          </Form.Item>
          {formulaType === FormulaTypeEnum.选择商品录入 ? (
            <Form.Item
              name="formulaGoodsList"
              rules={[
                {
                  validator: (
                    _: unknown,
                    detailList: FormulaGroupListDTO[],
                  ) => {
                    const result = detailList?.find((item) => {
                      return (
                        !item?.originalGoods.length ||
                        !item?.replaceGoods.length
                      );
                    });
                    if (!detailList?.length || result) {
                      return Promise.reject(new Error('请先选择商品完善公式'));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <FormulaGroupList
                formulaGroupList={detailList}
                onAddFormula={onAddFormula}
                onDelFormula={onDelFormula}
                onUpdateFormula={onUpdateFormula}
              />
            </Form.Item>
          ) : (
            <Form.Item
              label=""
              name="formulaGoodsStr"
              extra={extraNode}
              rules={[
                { required: true, whitespace: true, message: '请输入替换公式' },
              ]}
            >
              <Input placeholder="请输入替换公式" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
};
