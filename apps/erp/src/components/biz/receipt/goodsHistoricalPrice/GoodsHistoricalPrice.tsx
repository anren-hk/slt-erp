import {
  Checkbox,
  Flex,
  Modal,
  QuestionCircleOutlined,
  Space,
  Tooltip,
  TypographyV2,
  type CheckboxProps,
} from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import type { GoodsHistoricalPriceProps } from './type';
import { columns } from './columns';
import { stockPurchaseBillQueryHistoryPurchasePrice } from '@slt/services';
import { useMemo, useState } from 'react';

export const GoodsHistoricalPrice = (props: GoodsHistoricalPriceProps) => {
  const { skuId, skuCode, goodsName, supplierId: selectSupplierId } = props;

  const [checked, setChecked] = useState(true);
  const [total, setTotal] = useState({ lowestPrice: 0, highestPrice: 0 });

  // 切换选中状态的处理函数
  const handleCheckboxChange: CheckboxProps['onChange'] = (e) => {
    setChecked(e.target.checked);
  };

  const supplierId = useMemo(() => {
    if (checked && selectSupplierId) {
      return selectSupplierId;
    } else {
      return undefined;
    }
  }, [checked, selectSupplierId]);

  return (
    <Modal
      type="edit"
      title="历史采购价"
      footer={false}
      size="l"
      destroyOnClose
      fixedMaxHeight
      onBeforeTrigger={() => {
        setChecked(true);
        return true;
      }}
      trigger={<TypographyV2.Link>历史价格</TypographyV2.Link>}
    >
      <Flex justify="space-between" className="px-sm">
        <span>
          商品：{goodsName}【{skuCode}】
        </span>
        <Flex>
          <Checkbox checked={checked} onChange={handleCheckboxChange}>
            <span className="mr-xxs"> 仅展示当前供应商记录</span>
          </Checkbox>
          <Tooltip title="数据展示受供应商权限控制">
            <QuestionCircleOutlined />
          </Tooltip>
        </Flex>
      </Flex>
      <BizTable
        requestConfig={{
          api: stockPurchaseBillQueryHistoryPurchasePrice(),
          extraParams: {
            skuId: skuId,
            supplierId,
          },
          beforeData: {
            // TODO 类型
            beforeListData: (data, pageVO, responseAllData) => {
              const { highestPrice, lowestPrice } = responseAllData;
              setTotal({ highestPrice, lowestPrice });
              return data;
            },
          },
        }}
        table={{
          rowSelection: false,
          id: 'purchasePrice',
          rowKey: 'id',
          columns: columns,
          wrapperClassName: 'px-sm',
        }}
        showRowIndex
        search={false}
        toolbar={{
          left: (
            <Space size={60}>
              <span className="text-green-7">
                历史最低价：{total.lowestPrice}
              </span>
              <span className="text-red-7">
                历史最高价：{total.highestPrice}
              </span>
            </Space>
          ),
        }}
      />
    </Modal>
  );
};
