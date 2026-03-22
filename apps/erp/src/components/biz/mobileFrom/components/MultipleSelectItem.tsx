import { Flex, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { CheckList, Popup, Button } from 'antd-mobile';
import { createStyles } from 'antd-style';
import { useMemo, useState, type ReactNode } from 'react';

type CheckListItem = {
  label: ReactNode | string;
  value: string | number;
  key?: string | number;
};

type MultipleSelectItemProps = {
  value?: (string | number)[];
  options: CheckListItem[];
  onChange?: (value?: (string | number)[]) => void;
  fieldProps?: CommonRecord;
};

const { Text } = Typography;

export const MultipleSelectItem = (props: MultipleSelectItemProps) => {
  const { value, options, onChange, fieldProps } = props;

  const { onChange: configOnchange } = fieldProps || {};
  const [visible, setVisible] = useState(false);
  const [checkListValue, setCheckListValue] = useState(value);

  const { styles, cx } = useStyles();

  const valueName = useMemo(() => {
    return options
      .filter((item) => value?.includes(item.value))
      .map((item) => item.label)
      .join(',');
  }, [value, options]);

  const handleOk = () => {
    onChange?.(checkListValue);
    configOnchange?.(checkListValue);
    setVisible(false);
  };

  const handleCancel = () => {
    onChange?.(value);
    setVisible(false);
  };

  return (
    <>
      <Flex onClick={() => setVisible(true)} justify="end">
        {value && value?.length > 0 ? (
          <Text>{valueName}</Text>
        ) : (
          <Text className="text-placeholder">请选择</Text>
        )}
      </Flex>
      <Popup
        visible={visible}
        onMaskClick={() => {
          setVisible(false);
        }}
        destroyOnClose
      >
        <Flex vertical className={cx(styles.popup_content)}>
          <CheckList
            className="checkList"
            value={checkListValue}
            onChange={(value) => setCheckListValue(value)}
            multiple
          >
            {options.map((item) => (
              <CheckList.Item key={item.value} value={item.value}>
                {item.label || item.key}
              </CheckList.Item>
            ))}
          </CheckList>
          <Flex className="operation_container">
            <Flex className="operation_btns">
              <Button
                block
                size="large"
                className="!mr-xs !text-base"
                onClick={handleCancel}
              >
                取消
              </Button>
              <Button
                block
                color="primary"
                size="large"
                className="!text-base"
                onClick={handleOk}
              >
                确认
              </Button>
            </Flex>
          </Flex>
        </Flex>
      </Popup>
    </>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  popup_content: css`
    padding-bottom: 12px;
    max-height: 300px;
    overflow-y: scroll;
    position: relative;
    padding-bottom: 68px;

    .adm-list {
      .adm-list-body-inner {
        .adm-list-item {
          padding-left: 16px;
          .adm-list-item-content-main {
            font-size: ${token.fontSize}px;
          }
        }
      }
    }
    .operation_container {
      background-color: ${token.colorBgContainer};
      padding: 12px 16px;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      width: 100%;

      .operation_btns {
        width: 100%;
        height: 44px;
      }
    }
  `,
}));
