import { useCallback } from 'react';
import {
  Flex,
  MinusCircleFilled,
  msgWarn,
  PlusCircleFilled,
  Space,
} from '@slt/base-ui';
import {
  CodesInputSelectModal,
  GoodsSkuDistributionType,
  type InputSelectCodeValueDTO,
} from '@/components/biz';
import type { FormulaGoodsItemDTO, FormulaGroupListProps } from '../../types';
import type { BasicGoodsPageSkuDTO } from '@slt/services';

export const FormulaGroupList = (props: FormulaGroupListProps) => {
  const { formulaGroupList, onAddFormula, onDelFormula, onUpdateFormula } =
    props;

  /**选多个商品时数量必填*/
  const onGoodsNumValidate = useCallback((list?: BasicGoodsPageSkuDTO[]) => {
    if (list && list?.length > 1) {
      const result = list?.every((item) => !!item.goodsNum);
      !result && msgWarn('选多个商品时数量必填');
      return result;
    }
    return true;
  }, []);

  const renderCustomInputValue = useCallback(
    (values?: FormulaGoodsItemDTO[]) => {
      return values
        ?.map((item) => {
          return `${item?.code}*${item?.goodsNum || 1}`;
        })
        ?.join();
    },
    [],
  );

  const renderCodesInputSelectModal = (props: {
    index: number;
    type: 'originalGoods' | 'replaceGoods';
    value: FormulaGoodsItemDTO[];
  }) => {
    const { index, type, value } = props;
    const placeholder =
      type === 'originalGoods' ? '请选择原商品' : '请选择替换商品';
    return (
      <CodesInputSelectModal
        selectionType="checkbox"
        codeField="goodsSkuNo"
        codeKey="id"
        extraField="goodsNum"
        wrapperClassName="flex-1"
        distributionTypes={[
          GoodsSkuDistributionType.商品,
          GoodsSkuDistributionType.分销,
          GoodsSkuDistributionType.组合,
        ]}
        inputProps={{
          placeholder,
        }}
        disabled
        goodsNumAttr={{
          showGoodsNumInput: true,
          goodsNumIsRequired: false,
          onGoodsNumValidate,
        }}
        value={value as InputSelectCodeValueDTO[]}
        renderCustomInputValue={renderCustomInputValue}
        onChange={(value) => {
          onUpdateFormula(index, type, value as FormulaGoodsItemDTO[]);
        }}
      />
    );
  };

  return (
    <Flex vertical gap={8}>
      {formulaGroupList?.map((item, index) => {
        const { originalGoods, replaceGoods } = item;
        return (
          <Flex key={index} gap={8} align="center" justify="space-between">
            {renderCodesInputSelectModal({
              index,
              type: 'originalGoods',
              value: originalGoods,
            })}
            =
            {renderCodesInputSelectModal({
              index,
              type: 'replaceGoods',
              value: replaceGoods,
            })}
            <Space className="w-[50px] justify-between">
              {formulaGroupList?.length > 1 ? (
                <MinusCircleFilled
                  title="删除"
                  className="text-[20px] text-error"
                  onClick={() => onDelFormula(index)}
                />
              ) : null}
              {formulaGroupList?.length === index + 1 ? (
                <PlusCircleFilled
                  title="添加"
                  className="text-[20px] text-primary"
                  onClick={onAddFormula}
                />
              ) : null}
            </Space>
          </Flex>
        );
      })}
    </Flex>
  );
};
