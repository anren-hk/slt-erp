import { createStyles } from 'antd-style';

// 使用createStyles和tailwind结合的方式定义样式
export default createStyles(({ css, token }) => ({
  statisticsCardWrapper: css`
    width: 100%;
    border: 1px solid ${token.colorBorderSecondary};
    border-radius: ${token.borderRadiusLG}px;
    overflow: hidden;
  `,

  headerWrapper: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
  `,

  coveredHeaderBg: css`
    background: linear-gradient(90deg, #bbd7ff 0%, #fcfdff 100%);
  `,

  uncoveredHeaderBg: css`
    background: linear-gradient(90deg, #ffe7bb 0%, #fffef9 100%);
  `,

  headerTitle: css`
    font-weight: 500;
    font-size: 14px;
    line-height: 1.57;
    color: ${token.colorTextHeading};
  `,

  headerRatio: css`
    font-weight: 400;
    font-size: 14px;
    line-height: 1.57;
    color: ${token.colorTextHeading};
  `,

  contentWrapper: css`
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 12px;
  `,

  iconWrapper: css`
    width: 48px;
    height: 48px;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: ${token.colorBgContainer};
    position: relative;
    flex-shrink: 0;
  `,

  statisticsContent: css`
    display: flex;
    flex-direction: column;
    gap: 9px;
    flex: 1;
  `,

  statisticsItem: css`
    display: flex;
    align-items: center;
  `,

  statisticsLabel: css`
    display: flex;
    align-items: center;
    gap: 5px;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.57;
    color: ${token.colorTextHeading};
    min-width: 140px;
  `,

  statisticsValue: css`
    font-weight: 500;
    font-size: 20px;
    line-height: 1.4;
    color: ${token.colorTextHeading};
  `,

  questionIcon: css`
    color: ${token.colorTextDescription};
    cursor: pointer;
    display: flex;
    align-items: center;
  `,
}));
