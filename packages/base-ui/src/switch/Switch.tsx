import { useCallback, useEffect, useState, type FC } from 'react';
import { Switch as AntdSwitch } from 'antd';
import type { SwitchProps as AntdSwitchProps } from 'antd/lib';
import { useAuthProps, type AuthId } from '../hooks/useAuthProps';

type SwitchAuthProps =
  | {
      /** 开关启用权限id */
      enableAuthId: AuthId;
      /** 开关停用权限id */
      disuseAuthId: AuthId;
    }
  | {
      enableAuthId?: undefined;
      disuseAuthId?: undefined;
    };

export type SwitchProps = AntdSwitchProps & SwitchAuthProps;

export const Switch: FC<SwitchProps> = (props: SwitchProps) => {
  const { enableAuthId, disuseAuthId, disabled, onChange, ...rest } = props;
  const [switchDisabled, setSwitchDisabled] = useState(disabled);

  /** 开关启用权限 */
  const enableAuthProps = useAuthProps({
    authId: enableAuthId,
    disabled: !!disabled,
  });
  /** 开关停用权限 */
  const disuseAuthProps = useAuthProps({
    authId: disuseAuthId,
    disabled: !!disabled,
  });

  const handleSwitchDisabled = useCallback(
    (isChecked: boolean) => {
      // 开关打开，判断是否有停用权限——没有则禁用
      if (isChecked) {
        setSwitchDisabled(!!disuseAuthProps.disabled);
      } else {
        // 开关关闭，判断是否有启用权限——没有则禁用
        setSwitchDisabled(!!enableAuthProps.disabled);
      }
    },
    [disuseAuthProps.disabled, enableAuthProps.disabled],
  );

  const handleSwitchChange: AntdSwitchProps['onChange'] = useCallback(
    (
      checked: boolean,
      event:
        | React.MouseEvent<HTMLButtonElement>
        | React.KeyboardEvent<HTMLButtonElement>,
    ) => {
      handleSwitchDisabled(checked);
      onChange?.(checked, event);
    },
    [handleSwitchDisabled, onChange],
  );

  useEffect(() => {
    const checked = !!(
      rest?.checked ||
      rest?.defaultChecked ||
      rest?.value ||
      rest?.defaultValue
    );
    handleSwitchDisabled(checked);
  }, [
    rest?.checked,
    rest?.defaultChecked,
    rest?.defaultValue,
    rest?.value,
    handleSwitchDisabled,
  ]);

  return (
    <AntdSwitch
      {...rest}
      disabled={switchDisabled}
      onChange={handleSwitchChange}
    />
  );
};
