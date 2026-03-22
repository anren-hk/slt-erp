import { Flex, Typography } from '@slt/base-ui';
import { StatementTypeEnum, type StatementType } from '../../../types';
import type { StatementDetailBillInfoVO } from '@slt/services';
import { useStatementDetailContextContext } from '@/pages/statement/utils/PageContext';

type CollectionInfoProps = {
  /** 对账单类型：1、客户，2、供应商 */
  type: StatementType;
  value?: StatementDetailBillInfoVO;
};

const { Text, Link } = Typography;

/** 收款信息 */
export const CollectionInfo = (props: CollectionInfoProps) => {
  const { value, type } = props;
  const { setActiveKey } = useStatementDetailContextContext();

  const payMethod = type === StatementTypeEnum.客户 ? '收' : '付';

  const {
    // 合计应收
    totalPayableAmount,
    // 商品应收
    goodsPayableAmount,
    // 其他应收
    otherPayableAmount,
    // 调账金额
    adjustAmount,
    // 合计收款金额
    totalReceivedAmount,
    // 商品已收
    goodsReceivedAmount,
    // 其他已收
    otherReceivedAmount,
    // 剩余待收金额
    waitReceiveAmount,
  } = value || {};

  const handleToDetail = (tabKey: string) => {
    setActiveKey(tabKey);
  };

  return (
    <Flex vertical>
      <Flex>
        <Text>
          合计应{payMethod}（
          <Text className="text-error">{totalPayableAmount}</Text>）
          <Text>=</Text>商品应{payMethod}（
          <Link onClick={() => handleToDetail('goods')}>
            {goodsPayableAmount}
          </Link>
          ）<Text>+</Text>其他应{payMethod}（
          <Link onClick={() => handleToDetail('other')}>
            {otherPayableAmount}
          </Link>
          ）<Text>+</Text>调账金额（
          <Link onClick={() => handleToDetail('other')}>{adjustAmount}</Link>）
        </Text>
      </Flex>
      <Flex className="py-xxs">
        <Text>
          合计{payMethod}款金额（
          <Text className="text-error">{totalReceivedAmount}</Text>）
          <Text>=</Text>商品已{payMethod}（
          <Link onClick={() => handleToDetail('goods')}>
            {goodsReceivedAmount}
          </Link>
          ）<Text>+</Text>其他已{payMethod}（
          <Link onClick={() => handleToDetail('other')}>
            {otherReceivedAmount}
          </Link>
          ）
        </Text>
      </Flex>
      <Flex>
        <Text>
          剩余待{payMethod}金额（
          <Text className="text-error">{waitReceiveAmount}</Text>）
          <Text>=</Text>合计应{payMethod}（{totalPayableAmount}）<Text>-</Text>
          合计{payMethod}款金额（
          {totalReceivedAmount}）
        </Text>
      </Flex>
    </Flex>
  );
};
