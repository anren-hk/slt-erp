import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ token, css }) => ({
  container: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: ${token.paddingSM}px;
    background: ${token.colorBgContainer};
    border-radius: ${token.borderRadius}px;
    cursor: pointer;
    overflow: auto;

    &:focus-within {
      border-color: ${token.colorPrimary};
      box-shadow: 0 0 0 2px ${token.colorPrimaryBg};
      outline: 0;
    }

    &[disabled] {
      cursor: not-allowed;
      opacity: ${token.opacityLoading};
      pointer-events: none;
    }
  `,

  card: css`
    padding: ${token.paddingSM}px;
    border: 1px solid ${token.colorBorder};
    border-radius: ${token.borderRadiusLG}px;
    transition: all ${token.motionDurationMid};
  `,

  title: css`
    margin: 0 0 ${token.marginXS}px;
    font-size: ${token.fontSizeLG}px;
    font-weight: ${token.fontWeightStrong};
    color: ${token.colorText};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  description: css`
    margin: 0;
    font-size: ${token.fontSizeSM}px;
    color: ${token.colorTextSecondary};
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

  footer: css`
    display: flex;
    justify-content: flex-end;
    margin-top: ${token.marginXS}px;
  `,
}));
