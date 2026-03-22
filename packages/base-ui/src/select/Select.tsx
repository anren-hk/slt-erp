import { Select as AntdSelect, Flex, Tooltip, type SelectProps } from 'antd';
import { Typography } from '../typography/Typography';
import { forwardRef } from 'react';

const { Text } = Typography;

/**
 * @Desc: Select组件，在antd Select组件基础上，增加默认tooltip展示被收起的选项
 * @author 安仁
 */
const SelectComponent = forwardRef<any, SelectProps>((props, ref) => {
  const { mode, value } = props;
  return (
    <AntdSelect
      ref={ref}
      maxTagPlaceholder={
        mode === 'multiple'
          ? (omittedValues) => {
              const len = omittedValues?.length ?? 0;
              // NOTE:单独处理一个元素过长的情况
              if (len === 1 && len === value?.length) {
                const { label } = omittedValues[0];
                if (typeof label === 'string') {
                  return (
                    <Text title={label} ellipsis style={{ maxWidth: 150 }}>
                      {label}
                    </Text>
                  );
                }
                return (
                  <Tooltip title={label} placement="topLeft">
                    <Text ellipsis style={{ maxWidth: 150 }}>
                      {label}
                    </Text>
                  </Tooltip>
                );
              }

              const title = omittedValues.map(({ label, value }) => (
                <Text key={value} className="text-white">
                  {label}
                </Text>
              ));

              return (
                <Tooltip title={<Flex vertical>{title}</Flex>}>
                  <span>{`+ ${len} ...`}</span>
                </Tooltip>
              );
            }
          : undefined
      }
      {...props}
    />
  );
});

// 使用类型断言来保留所有静态属性
export const Select = SelectComponent as unknown as typeof AntdSelect;

// 保持与 AntdSelect 相同的静态属性
Object.setPrototypeOf(Select, AntdSelect);
Select.displayName = 'Select';
