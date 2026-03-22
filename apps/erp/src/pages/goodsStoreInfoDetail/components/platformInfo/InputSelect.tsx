import { createStyles } from 'antd-style';
import {
  AntdDropdown,
  Empty,
  Flex,
  Input,
  SearchOutlined,
  SpecialCountsInput,
  theme,
} from '@slt/base-ui';
import { cloneElement, useEffect, useMemo, useState } from 'react';

const { useToken } = theme;

interface Props {
  /**
   * 是否为特殊输入
   */
  isSpecial?: boolean;
  /**
   * 是否超出限制
   */
  isExceed?: boolean;
  maxLength?: number;
  className?: string;
  placeholder?: string;
  options: Array<{ label: string; value: string }>;
  value?: any;
  onChange?: (value: any) => void;
  generateNewValue: (text: string) => any;
}

export const InputSelect = (props: Props) => {
  const {
    isSpecial = false,
    options,
    value: propsValue,
    onChange: propsOnChange,
    isExceed = true,
    placeholder = '请输入',
    className,
    maxLength,
    generateNewValue,
  } = props;

  const { token } = useToken();

  const contentStyle: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
  };

  const menuStyle: React.CSSProperties = {
    boxShadow: 'none',
  };

  const [searchValue, setSearchValue] = useState('');
  const [inputValue, setInputValue] = useState(propsValue?.label || '');

  useEffect(() => {
    setInputValue(propsValue?.label || '');
  }, [propsValue?.label]);

  const { styles } = useStyles();

  const value = propsValue?.value
    ? { value: propsValue?.value, label: propsValue?.label }
    : undefined;

  const handleChange = (newValue: any) => {
    const data = {
      ...propsValue,
      value: newValue.value,
      label: newValue.label,
    };

    if (value?.value !== data.value) {
      propsOnChange?.(data);
    }
  };

  const handleBlur = (e: any) => {
    const text = e.target.value;

    if (text) {
      const targetOption = options.find((item) => item.label === text);

      if (targetOption) {
        handleChange(targetOption);
      } else {
        if (value?.label !== text) {
          handleChange(generateNewValue(text));
        }
      }
    } else {
      setInputValue(propsValue?.label || '');
    }
  };

  const handleSelect = ({ key }: any) => {
    const value = options.find((item) => item.value === key);

    handleChange(value);
  };

  const items = useMemo(
    () =>
      options
        .filter((option) => option.label.includes(searchValue))
        .map((item) => ({ label: item.label, key: item.value })),
    [options, searchValue],
  );

  return (
    <AntdDropdown
      menu={{
        items,
        selectable: true,
        selectedKeys: value?.value ? [value.value] : [],
        onClick: handleSelect,
      }}
      trigger={['click']}
      placement="bottom"
      overlayClassName={styles.dropdown}
      dropdownRender={(menus) => (
        <Flex vertical gap={4} style={contentStyle} className="h-full w-full">
          <Flex className="p-xxs">
            <Input
              suffix={<SearchOutlined />}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </Flex>
          {items.length ? (
            cloneElement(
              menus as React.ReactElement<{
                style: React.CSSProperties;
              }>,
              { style: menuStyle },
            )
          ) : (
            <Flex align="center" justify="center" className="h-[200px]">
              <Empty />
            </Flex>
          )}
        </Flex>
      )}
      onOpenChange={() => {
        setSearchValue('');
      }}
    >
      {isSpecial ? (
        <SpecialCountsInput
          className={className}
          placeholder={placeholder}
          showCount
          isExceed={isExceed}
          maxLength={maxLength}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={handleBlur}
        />
      ) : (
        <Input
          className={className}
          placeholder={placeholder}
          showCount
          maxLength={isExceed ? maxLength : undefined}
          count={isExceed ? undefined : { max: maxLength }}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={handleBlur}
        />
      )}
    </AntdDropdown>
  );
};

const useStyles = createStyles(({ css }) => ({
  dropdown: css`
    .ant-dropdown-menu {
      width: 100%;
      height: 200px;
    }
  `,
}));
