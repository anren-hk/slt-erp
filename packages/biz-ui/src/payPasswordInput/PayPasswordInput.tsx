import { useMemo } from 'react';
import type { PayPasswordInputProps } from './PayPasswordInput.types';
import { usePayPasswordInput } from './usePayPasswordInput';
import {
  Condition,
  EyeInvisibleOutlined,
  EyeOutlined,
  Flex,
  Input,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { isNil } from 'lodash-es';

/** 输入框之间的间距 */
const INPUT_SPACE = 8;
/**  */
const DEFAULT_BOX_WIDTH = 340;

const useStyles = createStyles(({ css }) => {
  return {
    opt_input_wrap: css`
      .ant-otp {
        width: 100%;
        height: 100%;

        & > input.ant-otp-input {
          height: 100%;
          border: 1px solid #d9d9d9;
          border-radius: 6px;
          font-size: 12px;
          line-height: 22px;
          user-select: none;
        }
        & > input.ant-otp-input:focus {
          border: 0;
          outline: 1px solid #1677ff;
        }

        .ant-otp-input-wrapper {
          height: 100%;
          flex: 1;

          .ant-otp-mask-icon {
            font-size: 18px;
          }

          & > input {
            height: 100%;
            border: 1px solid #d9d9d9;
            border-radius: 6px;
            font-size: 12px;
            line-height: 22px;
            user-select: none;
          }
          & > input:focus {
            border: 0;
            outline: 1px solid #1677ff;
          }
        }
      }
    `,
  };
});

/** 支付密码optInput输入框 */
export const PayPasswordInput = (props: PayPasswordInputProps) => {
  const {
    value,
    isMask,
    extra,
    showEye,
    otpInputProps,
    size = 50,
    length = 6,
    onChange,
    onMaskChange,
  } = usePayPasswordInput(props);

  const { styles } = useStyles();

  const boxWidth = useMemo(() => {
    return length > 0
      ? Math.ceil(
          size * length + (length - 1) * INPUT_SPACE + (showEye ? 32 : 0),
        )
      : DEFAULT_BOX_WIDTH;
  }, [length, showEye, size]);

  return (
    <Flex
      align="center"
      className={styles.opt_input_wrap}
      style={{ width: boxWidth, height: size }}
    >
      <Input.Otp
        {...otpInputProps}
        mask={isMask ? '●' : undefined}
        length={length}
        value={value}
        onInput={(val) => {
          onChange?.(val.join(''));
        }}
      />
      {showEye ? (
        <Flex
          align="center"
          className="ml-xs cursor-pointer"
          onClick={onMaskChange}
        >
          <Condition visible={isMask}>
            <EyeInvisibleOutlined className="text-lg text-description" />
          </Condition>
          <Condition visible={!isMask}>
            <EyeOutlined className="text-lg text-description" />
          </Condition>
        </Flex>
      ) : null}
      {extra}
    </Flex>
  );
};
