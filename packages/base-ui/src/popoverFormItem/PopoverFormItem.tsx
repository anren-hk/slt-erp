import { Form, Popover } from 'antd';
import type { FormItemProps } from 'antd';
import { cloneElement, useState } from 'react';
import { useStyles } from './style';
import { twMerge } from 'tailwind-merge';

const InnerFormItem = (props: { children: React.ReactElement }) => {
  const { children, ...rest } = props;

  const [isHovered, setIsHovered] = useState(false);

  const { errors } = Form.Item.useStatus();

  const handleOpenChange = (visible: boolean) => {
    if (errors.length > 0) {
      setIsHovered(visible);

      return;
    }

    setIsHovered(false);
  };

  const childNode = cloneElement(children, {
    ...children.props,
    ...rest,
  });

  const open = !errors.length ? false : isHovered;

  return (
    <Popover
      open={open}
      trigger={['click', 'hover']}
      placement="topLeft"
      onOpenChange={handleOpenChange}
      content={
        <div>
          {errors.map((error, index) => (
            <div key={index} style={{ color: '#ff4d4f' }}>
              {error}
            </div>
          ))}
        </div>
      }
    >
      {childNode}
    </Popover>
  );
};

interface PopoverFormItemProps extends FormItemProps {
  children: React.ReactElement;
}

export const PopoverFormItem = ({
  children,
  name,
  rules,
  className,
  ...rest
}: PopoverFormItemProps) => {
  const { styles } = useStyles();

  return (
    <Form.Item
      name={name}
      rules={rules}
      {...rest}
      className={twMerge(styles.popoverFormItem, className)}
    >
      <InnerFormItem>{children}</InnerFormItem>
    </Form.Item>
  );
};
