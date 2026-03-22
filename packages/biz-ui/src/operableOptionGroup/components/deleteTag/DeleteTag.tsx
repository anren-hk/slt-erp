import { DeleteOutlined, Popconfirm } from '@slt/base-ui';
import { clsx } from 'clsx';
import { useState } from 'react';
import { useStyles } from './DeleteTag.styles';

type Props = {
  businessText?: string;
  onConfirm: () => void;
};

export const DeleteTag = ({ businessText = '标签', onConfirm }: Props) => {
  // 这里需要动手去控制 Popconfirm 来判断 icon 的样式，避免点击之后失焦 icon 就不展示了
  const [open, setOpen] = useState(false);
  const { styles } = useStyles();

  return (
    <Popconfirm
      title={`确定删除该${businessText}吗？`}
      onConfirm={onConfirm}
      onOpenChange={(visible) => {
        setOpen(visible);
      }}
      destroyTooltipOnHide
    >
      <DeleteOutlined
        title="删除"
        open={open}
        className={clsx(styles.delete_icon, {
          [styles.show_delete_icon]: open,
        })}
        onClick={() => setOpen(true)}
      />
    </Popconfirm>
  );
};
