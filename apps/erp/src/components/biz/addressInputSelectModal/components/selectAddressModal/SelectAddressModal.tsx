import { Cascader, Flex, Modal, Typography } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import type { SelectAddressModalProps } from '../../type';
import { useSelectAddressModal } from './useSelectAddressModal';

/**省、市、区选择组件 */
export const SelectAddressModal = (props: SelectAddressModalProps) => {
  const {
    title = '选择区域',
    visible,
    treeData,
    value,
    cascaderProps = {},
    trigger,
    showModal,
    handleCancel,
    handleOk,
    handleChange,
    handleClear,
  } = useSelectAddressModal(props);
  const { styles, cx } = useStyles();

  return (
    <>
      {trigger(showModal)}
      <Modal
        type="edit"
        size="l"
        title={title}
        open={visible}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Flex className="mb-xs">选择区域</Flex>
        <Cascader.Panel
          multiple
          className={cx(styles.defaultFareCascader, 'h-[60vh]')}
          options={treeData}
          value={value}
          showCheckedStrategy={Cascader.SHOW_CHILD}
          onChange={handleChange}
          {...cascaderProps}
        />
        <Typography.Link className="mt-xxs" onClick={handleClear}>
          清空
        </Typography.Link>
      </Modal>
    </>
  );
};

const useStyles = createStyles(({ css }) => ({
  defaultFareCascader: css`
    .ant-cascader-menus {
      width: 100%;
    }
  `,
}));
