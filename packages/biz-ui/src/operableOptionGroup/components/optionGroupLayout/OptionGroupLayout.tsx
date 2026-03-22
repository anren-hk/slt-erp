import { useCallback, useMemo, useState } from 'react';
import {
  Checkbox,
  Col,
  Condition,
  EditOutlined,
  Flex,
  Radio,
  Row,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import { OptionLabelInput } from '../optionLabelInput/OptionLabelInput';
import type {
  OptionGroupLayoutProps,
  OptionKey,
} from './OptionGroupLayout.types';
import { useStyles } from './OptionGroupLayout.styles';
import { DeleteTag } from '../deleteTag/DeleteTag';
import { escapeRegExp } from '@slt/utils';

export const OptionGroupLayout = (props: OptionGroupLayoutProps) => {
  const {
    type,
    list,
    checkedKeys = [],
    operateConfig,
    addConfig,
    fieldNames,
    businessText = '标签',
    optionConfig,
    highLightValue = '',
  } = props;
  const { label = 'label', value = 'value', tip = 'tip' } = fieldNames || {};
  const { onEdit, onDelete } = operateConfig || {};
  const { colNumber = 3 } = optionConfig || {};

  const { styles, cx } = useStyles();

  const [editingKeys, setEditingKeys] = useState<OptionKey[]>([]);

  const span = useMemo(() => {
    return 24 / colNumber;
  }, [colNumber]);

  const handleClickEdit = useCallback((key: OptionKey) => {
    setEditingKeys((prev) => [...prev, key]);
  }, []);

  const handleCancelEdit = useCallback((key: OptionKey) => {
    setEditingKeys((prev) => prev.filter((r) => r !== key));
  }, []);

  const handleEditOk = useCallback(
    (value: string, id: OptionKey) => {
      onEdit?.(value, id);
      handleCancelEdit(id);
    },
    [handleCancelEdit, onEdit],
  );

  return (
    <Row>
      {list.map((item: Record<string, string>) => {
        const { [value]: key, [label]: optionName, [tip]: optionTip } = item;
        const isEditing = editingKeys.includes(key);

        const search = escapeRegExp(highLightValue.trim());
        let nameList = [optionName];
        if (search && optionName.includes(search)) {
          // 拆分高亮内容
          const regex = new RegExp(`(${search})`, 'gi');
          nameList = optionName.split(regex).filter(Boolean);
        }

        return (
          <Col span={span} key={key} className={styles.option_wrap}>
            <Condition visible={isEditing}>
              <OptionLabelInput
                defaultValue={optionName}
                onOk={(value) => handleEditOk(value, key)}
                onCancel={() => handleCancelEdit(key)}
                inputConfig={addConfig?.inputConfig}
              />
            </Condition>
            <Condition visible={!isEditing}>
              <Flex
                align="center"
                className={cx(styles.option_content, {
                  [styles.selected_option]: checkedKeys.includes(key),
                })}
              >
                {type === 'checkbox' ? (
                  <Checkbox
                    value={key}
                    className="w-0 flex-1 pl-xs leading-[24px]"
                  >
                    <Typography.Text
                      ellipsis
                      title={optionName}
                      className="leading-[24px]"
                    >
                      {nameList.map((r, i) =>
                        search === r ? (
                          <Typography.Text key={i} type="danger">
                            {r}
                          </Typography.Text>
                        ) : (
                          <Typography.Text key={i}>{r}</Typography.Text>
                        ),
                      )}
                    </Typography.Text>
                    <SysTooltip
                      showTooltipIcon={!!optionTip}
                      title={optionTip}
                      className="!visible"
                    />
                  </Checkbox>
                ) : (
                  <Radio value={key} className={styles.option_item}>
                    <Typography.Text
                      ellipsis
                      title={optionName}
                      className="leading-[24px]"
                    >
                      {nameList.map((r, i) =>
                        search === r ? (
                          <Typography.Text key={i}>{r}</Typography.Text>
                        ) : (
                          <Typography.Text key={i}>{r}</Typography.Text>
                        ),
                      )}
                    </Typography.Text>
                    <SysTooltip
                      showTooltipIcon={!!optionTip}
                      title={optionTip}
                      className="!visible"
                    />
                  </Radio>
                )}
                <Condition visible={!!onEdit}>
                  <EditOutlined
                    title="编辑"
                    onClick={() => handleClickEdit(key)}
                  />
                </Condition>
                <Condition visible={!!onDelete}>
                  <DeleteTag
                    businessText={businessText}
                    onConfirm={() => onDelete?.(item)}
                  />
                </Condition>
              </Flex>
            </Condition>
          </Col>
        );
      })}
      <Condition visible={addConfig?.showAddInput}>
        <Col span={span} className={cx(styles.option_wrap, 'h-[24px]')}>
          <OptionLabelInput
            businessText={businessText}
            onOk={(value) => addConfig?.onAdd(value)}
            onCancel={() => addConfig?.onCancelAdd()}
            inputConfig={addConfig?.inputConfig}
          />
        </Col>
      </Condition>
    </Row>
  );
};
