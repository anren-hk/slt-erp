import {
  Button,
  DownOutlined,
  Dropdown,
  Typography,
  useAppContext,
  type ButtonProps,
} from '@slt/base-ui';
import type { ReactNode } from 'react';
import type {
  ImportModalImportDesc,
  ImportModalProps,
} from './ImportModalTypes';
import { ImportModal } from './ImportModal';
import { createStyles } from 'antd-style';
import { twMerge } from 'tailwind-merge';

interface Props {
  items: Array<
    {
      key: string;
      label: ReactNode;
      authId: string;
      desc?: ImportModalImportDesc[];
    } & Omit<ImportModalProps, 'importDesc' | 'trigger'>
  >;
  showResultItem?: boolean;
  resultItemLabel?: ReactNode;
  buttonProps?: ButtonProps;
  children?: ReactNode;
}

export const ImportButtonV2 = (props: Props) => {
  const {
    items,
    showResultItem = true,
    resultItemLabel = '导入结果查询',
    buttonProps,
    children = '导入',
  } = props;

  const { styles } = useStyles();

  const { openTab } = useAppContext();

  const handleGotoResult = () => {
    openTab?.('/importResult');
  };

  return (
    <Dropdown
      overlayClassName={twMerge('ant-row-clickRowNotSave', styles.dropdown)}
      menu={{
        items: [
          ...items.map(({ label, desc, ...item }) => ({
            key: item.key,
            label: (
              <ImportModal
                trigger={<Typography.Text>{label}</Typography.Text>}
                importDesc={desc}
                {...item}
              />
            ),
            authId: item.authId,
          })),
          ...(showResultItem
            ? [
                {
                  label: <Typography.Text>{resultItemLabel}</Typography.Text>,
                  key: 'queryImport',
                  authId: '-1',
                  onClick: handleGotoResult,
                },
              ]
            : []),
        ],
      }}
    >
      <Button icon={<DownOutlined />} iconPosition="end" {...buttonProps}>
        {children}
      </Button>
    </Dropdown>
  );
};

const useStyles = createStyles(({ css }) => ({
  dropdown: css`
    .ant-dropdown-menu-item {
      padding: 0 !important;

      .ant-dropdown-menu-title-content {
        display: flex;
      }

      .ant-typography {
        padding: 5px 12px;
        width: 100%;
      }
    }
  `,
}));
