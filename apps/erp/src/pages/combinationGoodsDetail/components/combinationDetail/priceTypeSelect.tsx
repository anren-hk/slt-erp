import { Flex, QuestionCircleOutlined, Select, Tooltip } from '@slt/base-ui';
import { useMemo } from 'react';
import { PriceTypeEnum } from '../../types';

// 价格类型选项配置
const PRICE_TYPE_OPTIONS = {
  // 自有组合商品选项
  own: [
    { label: '定价', value: PriceTypeEnum.UNIT_PRICE },
    { label: '固定成本价', value: PriceTypeEnum.REFERENCE_COST },
    { label: '标准售价', value: PriceTypeEnum.STANDARD_PRICE },
    { label: '基础分销价', value: PriceTypeEnum.BASIC_DISTRIBUTION_PRICE },
  ],
  // 分销组合商品选项
  distribution: [
    { label: '定价', value: PriceTypeEnum.UNIT_PRICE },
    { label: '分销价', value: PriceTypeEnum.PURCHASE_PRICE },
    { label: '标准售价', value: PriceTypeEnum.STANDARD_PRICE },
    { label: '基础分销价', value: PriceTypeEnum.BASIC_DISTRIBUTION_PRICE },
  ],
};

export interface PriceTypeSelectProps {
  /** 分销类型：'1' 自有，'2' 分销 */
  distributionType: string;
  /** 当前选择的价格类型 */
  value?: PriceTypeEnum;
  /** 价格类型变更回调 */
  onChange?: (priceType: PriceTypeEnum) => void;
  /** 是否禁用 */
  disabled?: boolean;
}

export const PriceTypeSelect: React.FC<PriceTypeSelectProps> = ({
  distributionType,
  value = PriceTypeEnum.UNIT_PRICE,
  onChange,
  disabled = false,
}) => {
  // 根据分销类型获取对应的选项
  const options = useMemo(() => {
    return distributionType === '1'
      ? PRICE_TYPE_OPTIONS.own
      : PRICE_TYPE_OPTIONS.distribution;
  }, [distributionType]);

  const handleChange = (newValue: PriceTypeEnum) => {
    onChange?.(newValue);
  };

  return (
    <Flex align="center" gap={4}>
      <Select
        value={value}
        onChange={handleChange}
        options={options}
        size="small"
        style={{ width: 100 }}
        disabled={disabled}
        placeholder="选择价格"
      />
      <Tooltip
        title="支持选择带出明细商品的指定价格，用于自动计算金额和分摊比例"
        placement="top"
      >
        <QuestionCircleOutlined style={{ color: '#999', cursor: 'help' }} />
      </Tooltip>
    </Flex>
  );
};

export default PriceTypeSelect;
