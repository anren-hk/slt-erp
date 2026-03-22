import {
  Button,
  Condition,
  ExclamationCircleOutlined,
  Flex,
  IconFont,
  Image,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import {
  easyCastingBorrowImgUrl,
  easyCastingFrozenImgUrl,
  ShulianLoanState,
} from '../../data';
import { symbols } from '@slt/base-utils';
import { useCenterCardArea } from './useCenterCardArea';
import { ApplyRecordsModal } from '../applyRecordsModal/ApplyRecordsModal';
import type { CenterCardAreaProps } from './CenterCardArea.types';
import { LoanPopUpModal } from '../loanPopUpModal/LoanPopUpModal';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ token, css }) => {
  return {
    card_wrap: css`
      padding: ${token.padding}px;
      border-radius: 8px;
      border: 3px solid transparent;
      background-color: ${token.colorPrimaryBg};
      background-clip: padding-box, border-box;
      background-origin: padding-box, border-box;
      box-shadow: 0px 4px 16px 0px rgba(0, 0, 0, 0.05);
      width: 100%;
      height: 302px;

      @media (min-height: 900px) {
        height: 340px;
      }

      @media (min-height: 1100px) {
        height: 360px;
      }
    `,
    overdue_outside_box: css`
      background-image:
        linear-gradient(0deg, rgb(255, 255, 255) 70%, rgb(255, 241, 240) 96%),
        linear-gradient(0deg, rgb(247, 247, 247) 70%, rgb(255, 192, 192) 96%);
    `,
    primary_outside_box: css`
      background-image:
        linear-gradient(0deg, rgb(255, 255, 255) 70%, rgb(239, 245, 253) 96%),
        linear-gradient(0deg, rgb(255, 255, 255) 50%, rgb(255, 255, 255) 50%);
      box-shadow: 0px 4px 16px 0px rgba(0, 0, 0, 0.05);
    `,

    card_inside_wrap: css`
      padding: 36px 48px;
      border-radius: 8px;
      border: 2px solid transparent;
      background-clip: padding-box, border-box;
      background-origin: padding-box, border-box;
    `,
    overdue_inside_box: css`
      background-image:
        linear-gradient(0deg, rgb(255, 255, 255) 70%, rgb(255, 241, 240) 96%),
        linear-gradient(
          0deg,
          rgba(219, 219, 219, 0.2) 70%,
          rgba(255, 184, 184, 0.4) 96%
        );
    `,
    primary_inside_box: css`
      background-image:
        linear-gradient(0deg, rgb(255, 255, 255) 70%, rgb(240, 245, 253) 96%),
        linear-gradient(0deg, rgb(241, 242, 245) 70%, rgb(255, 255, 255) 96%);
    `,
  };
});

export const CenterCardArea = (props: CenterCardAreaProps) => {
  const {
    creditInfo,
    isOverdue,
    isFrozen,
    applyModalRef,
    loanPopUpModalRef,
    handleApplyCredit,
    handleShowLoanPopUpModal,
    onShowCoverPageModal,
  } = useCenterCardArea(props);

  const { styles, cx } = useStyles();

  return (
    <>
      <Flex
        className={cx(styles.card_wrap, {
          [styles.overdue_outside_box]: isOverdue,
          [styles.primary_outside_box]: !isOverdue,
        })}
      >
        <Flex
          flex={1}
          className={cx(styles.card_inside_wrap, {
            [styles.overdue_inside_box]: isOverdue,
            [styles.primary_inside_box]: !isOverdue,
          })}
        >
          <Flex vertical flex={1} justify="center">
            <Condition
              visible={
                creditInfo?.creditStatus === ShulianLoanState.未申请 ||
                creditInfo?.creditStatus === ShulianLoanState.申请中 ||
                creditInfo?.creditStatus === ShulianLoanState.审核驳回
              }
            >
              <div className="mb-xxs text-[24px] font-[500]">最高授信额度</div>
              <div className="text-[60px] font-[700] text-primary">
                {symbols.yuan}1,000,000.00
              </div>
              <div className="text-lg text-text-secondary">
                年化率（单利）最低7.3%，借1万元用1天只需2元。以最终审核为准
              </div>
              <div className="mt-md">
                <Condition
                  visible={
                    creditInfo?.creditStatus === ShulianLoanState.未申请 ||
                    creditInfo?.creditStatus === ShulianLoanState.审核驳回
                  }
                >
                  <Button
                    className="w-[327px]"
                    type="primary"
                    size="large"
                    onClick={handleApplyCredit}
                  >
                    申请额度
                  </Button>
                </Condition>
                <Condition
                  visible={creditInfo?.creditStatus === ShulianLoanState.申请中}
                >
                  <Button className="w-[327px]" disabled size="large">
                    申请中
                  </Button>
                </Condition>
              </div>
            </Condition>
            <Condition
              visible={
                creditInfo?.creditStatus === ShulianLoanState.正常 ||
                creditInfo?.creditStatus === ShulianLoanState.使用中 ||
                isFrozen
              }
            >
              <Typography.Text className="mb-sm text-[16px] leading-[32px]">
                你可以借
              </Typography.Text>
              <div className="mb-base">
                <Typography.Text
                  className="relative text-[60px] font-[700] leading-[60px] text-primary"
                  style={{ lineHeight: '60px' }}
                >
                  {symbols.yuan}
                  {creditInfo?.loanableAmount}
                  <Condition visible={isFrozen}>
                    <IconFont
                      type="icon-img_ydjicon"
                      className="absolute right-[-120px] top-[-36px] text-[136px]"
                    />
                  </Condition>
                </Typography.Text>
              </div>
              <Flex gap={16} className="mb-base">
                <Typography.Text type="secondary" className="text-lg">
                  总额度{creditInfo?.checkedLimit}元
                </Typography.Text>
                <Typography.Text type="secondary" className="text-lg">
                  剩余额度{creditInfo?.remainLimit}元
                </Typography.Text>
              </Flex>
              <Flex gap={16}>
                <Button
                  type="primary"
                  disabled={isFrozen ? '账户已被冻结' : false}
                  onClick={handleShowLoanPopUpModal}
                >
                  <Flex align="center" gap={4}>
                    去借钱
                    <div onClick={(e) => e.stopPropagation()}>
                      <Tooltip
                        placement="top"
                        title="根据您过去15天的销售情况综合评估"
                      >
                        <ExclamationCircleOutlined />
                      </Tooltip>
                    </div>
                  </Flex>
                </Button>
                <Button
                  disabled={isFrozen ? '账户已被冻结' : false}
                  onClick={handleApplyCredit}
                >
                  提升额度
                </Button>
              </Flex>
            </Condition>
          </Flex>
          <Flex align="center" className="flex-shrink-0">
            <Image
              preview={false}
              src={
                isOverdue ? easyCastingFrozenImgUrl : easyCastingBorrowImgUrl
              }
              width={160}
              height={160}
            />
          </Flex>
        </Flex>
      </Flex>
      <ApplyRecordsModal ref={applyModalRef} creditInfo={creditInfo} />
      <LoanPopUpModal
        ref={loanPopUpModalRef}
        creditInfo={creditInfo}
        onShowFinanceInfoMask={onShowCoverPageModal}
      />
    </>
  );
};
