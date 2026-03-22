import type { StatementQueryDiffVO } from '@slt/services';
import type { StatementType } from '../../types';
import {
  Alert,
  Flex,
  QuestionCircleOutlined,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import { isNil } from 'lodash-es';
import { useRef } from 'react';
import { createStyles } from 'antd-style';

const { Text, Link } = Typography;

export const TopAlert = (props: {
  isH5?: boolean;
  diffData?: StatementQueryDiffVO;
  type: StatementType;
}) => {
  const { isH5 = false, diffData, type } = props;
  const alertRef = useRef<{
    nativeElement: HTMLDivElement;
  }>(null);
  const { styles, cx } = useStyles();

  if (
    !diffData ||
    isNil(diffData?.currentCount) ||
    isNil(diffData.synergyCount) ||
    diffData?.synergyCount === diffData?.currentCount
  ) {
    return null;
  }

  const { currentCount, synergyCount, synergyStatementNo } = diffData;
  let msg;
  if (type === 1) {
    msg = (
      <Text className="text-base">
        当前对账单的单据数
        <Text className="text-base text-error">({currentCount}条)</Text>
        和客户系统内协同生成的供应商对账单
        {synergyStatementNo}的单据数
        <Text className="text-base text-error">({synergyCount}条)</Text>
        有差异，请两边核对一下。
        <br />
        有差异的单据已在双方对账单详情用【差异】标签标记，可在【商品应收-单据明细】【其他应收及调账】通过查询条件筛选出来核对
      </Text>
    );
  } else {
    msg = (
      <Text className="text-base">
        当前对账单的单据数
        <Text className="text-base text-error">({currentCount}条)</Text>
        和供应商系统内协同生成的客户对账单
        {synergyStatementNo}的单据数
        <Text className="text-base text-error">({synergyCount}条)</Text>
        有差异，请两边核对一下。
        <br />
        有差异的单据已在双方对账单详情用【差异】标签标记，可在【商品应付-单据明细】【其他应付及调账】通过查询条件筛选出来核对
      </Text>
    );
  }

  return (
    <Alert
      ref={alertRef}
      className={cx(isH5 ? '' : styles.top_alert, 'm-xs rounded-lg')}
      message={
        <Flex align={isH5 ? 'end' : 'center'} vertical={isH5}>
          {msg}
          <Tooltip
            placement="bottom"
            getPopupContainer={() =>
              alertRef.current?.nativeElement || document.body
            }
            title={
              <Text className="text-white">
                一般造成双方对账单有差异的原因有如下几种，请依次排查一下：
                <br />
                1、账单内有双方手工做的线下单据（单据来源=手工创建），需核实后手工补单后添加到对账单内
                <br />
                2、订单处理存在生成失败的销售出库单，可以去重新生成成功后，手工添加到对账单内
                <br />
                3、售后处理存在生成失败的销售退货单，可以去重新生成成功后，手工添加到对账单内
                <br />
                4、差异单据已经在别的对账单中，同一单据不支持存在多个对账单内
              </Text>
            }
          >
            <Link className="ml-lg cursor-help text-base">
              <QuestionCircleOutlined className="mr-xxs" />
              查看差异原因
            </Link>
          </Tooltip>
        </Flex>
      }
      type="error"
      closable
    />
  );
};

const useStyles = createStyles(({ css, prefixCls }) => ({
  top_alert: css`
    .${prefixCls}-tooltip {
      width: 400px;
      max-width: unset;
    }
  `,
}));
