import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  container: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: ${token.padding}px;
    background: ${token.colorBgContainer};
    border-radius: ${token.borderRadius}px;
    cursor: pointer;

    &:focus-within {
      outline: 0;
    }

    &[disabled] {
      cursor: not-allowed;
      opacity: ${token.opacityLoading};
      pointer-events: none;
    }
  `,

  card: css`
    position: relative;
    padding: ${token.paddingSM}px;
    background: ${token.colorFillQuaternary};
    border-radius: 4px;
    transition: all ${token.motionDurationMid};
    overflow: hidden;
    border: 1px solid ${token.colorBorder};

    &::after {
      content: '';
      position: absolute;
      top: -24px;
      right: -24px;
      width: 48px;
      height: 48px;
      background: ${token.colorPrimary};
      transform: rotate(45deg);
      opacity: 0;
      transition: opacity ${token.motionDurationMid};
    }

    &::before {
      content: '✓';
      position: absolute;
      top: 4px;
      right: 4px;
      color: white;
      font-size: 12px;
      z-index: 1;
      opacity: 0;
      transition: opacity ${token.motionDurationMid};
    }

    &[data-selected='true'] {
      background: ${token.colorPrimaryBg};
      border: 1px solid ${token.colorPrimary};
      &::after {
        opacity: 1;
      }

      &::before {
        opacity: 1;
      }
    }
  `,

  title: css`
    margin: 0 0 ${token.marginXXS}px;
    font-size: ${token.fontSizeSM}px;
    font-weight: ${token.fontWeightStrong};
    color: ${token.colorTextLabel};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  description: css`
    margin: 0;
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorTextDescription};
    line-height: ${token.lineHeight};
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  `,

  placeholder: css`
    padding: ${token.padding}px;
    text-align: center;
    color: ${token.colorTextPlaceholder};
  `,
}));
