import { DownOutlined } from '@ant-design/icons';
import { Dropdown, Space } from 'antd';
import { clsx } from 'clsx';
import { cloneElement } from 'react';
import { useStyles } from './styles';
import type { OperationGroupListType, TableOperationGroupProps } from './types';
import { useTableOperation } from './useTableOperationGroup';

type Props = TableOperationGroupProps;

/**
 * - 表格根据列宽展示操作按钮，超出两行时，操作列自动收起，显示更多按钮，点击按钮展开操作列
 * - 操作列默认列宽为 sltColumnWidths.operate = 200px
 */
export const TableOperationGroup = (props: Props) => {
  const {
    commonProps = {},
    operationList,
    maxRows,
    dropdownProps,
    ...restProps
  } = props;

  const { styles } = useStyles();

  const { showMore, insideOperationList, outsideOperationList } =
    useTableOperation(props);

  const renderOperation = (operationItem: OperationGroupListType) => {
    const { label } = operationItem;

    return cloneElement(label, {
      key: operationItem.key,
      ...commonProps,
    });
  };

  const renderMenuItem = () => {
    return insideOperationList.map((item, index) => {
      return {
        label: renderOperation(item),
        key: item.key || index,
      };
    });
  };

  return (
    <Space wrap {...restProps}>
      {outsideOperationList.map((item) => {
        return renderOperation(item);
      })}
      {showMore ? (
        <Dropdown
          {...dropdownProps}
          overlayClassName={clsx(
            styles.dropdown_overlay,
            dropdownProps?.overlayClassName,
            'ant-row-clickRowNotSave',
          )}
          menu={{
            items: renderMenuItem(),
          }}
        >
          <a
            className={clsx({
              hidden: !showMore,
              'inline-block': !showMore,
            })}
            key="more"
          >
            更多 <DownOutlined />
          </a>
        </Dropdown>
      ) : null}
    </Space>
  );
};
