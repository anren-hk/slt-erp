import { useMemo } from 'react';
import { createStyles } from 'antd-style';
import {
  Anchor,
  Checkbox,
  Col,
  Flex,
  Partition,
  Row,
  Spin,
  TypographyV2,
} from '@slt/base-ui';
import type { GroupByLetterCheckboxListProps } from '../types';

/**按字母顺序展示 */
export const GroupByLetterCheckboxList = (
  props: GroupByLetterCheckboxListProps,
) => {
  const {
    loading,
    groupedOptions,
    selectedKeys,
    fieldNames,
    onCheckboxChange,
  } = props;
  const { label: labelName = 'key', value: valueName = 'value' } =
    fieldNames || {};

  const { styles, cx } = useStyles();

  const pathname = `${window.location.origin}${window.location.pathname}`;

  const uniqueId = useMemo(() => {
    // 当同一个页面渲染多个，anchor跳转就有问题
    // 用时间戳区分id
    return Date.now().toString();
  }, []);

  return (
    <Spin spinning={loading} wrapperClassName="w-full">
      {groupedOptions?.length ? (
        <Flex className="relative w-full">
          <Flex flex={1}>
            <Flex vertical className="w-full">
              {groupedOptions?.map(([letter, options]) => {
                return (
                  <Partition
                    key={letter}
                    title={letter?.toUpperCase?.()}
                    id={`${uniqueId}-${letter}`}
                    titleClassName="!text-base"
                  >
                    <Row className="w-full">
                      {options?.map((option) => {
                        const label = option?.[labelName] as string;
                        const value = option?.[valueName] as string;
                        const isChecked = selectedKeys.some(
                          (item) => item.value === value,
                        );
                        return (
                          <Col key={value} className="mb-xs" span={8}>
                            <Checkbox
                              onChange={(e) =>
                                onCheckboxChange(e.target.checked, {
                                  [labelName]: label,
                                  [valueName]: value,
                                })
                              }
                              key={value}
                              checked={isChecked}
                            >
                              {label}
                            </Checkbox>
                          </Col>
                        );
                      })}
                    </Row>
                  </Partition>
                );
              })}
            </Flex>
          </Flex>
          <Flex className="w-[20px]">
            <Anchor
              affix={false}
              className={cx(styles.anchor, 'fixed')}
              items={groupedOptions?.map(([letter]) => {
                return {
                  key: letter,
                  href: `${pathname}#${uniqueId}-${letter}`,
                  title: letter?.toUpperCase?.(),
                };
              })}
            />
          </Flex>
        </Flex>
      ) : (
        <TypographyV2.Text>暂无数据</TypographyV2.Text>
      )}
    </Spin>
  );
};

const useStyles = createStyles(({ css }) => ({
  anchor: css`
    .ant-anchor:before {
      display: none !important;
    }
    .ant-anchor {
      text-align: center;
      padding-inline: 4px;
      font-weight: 500;
    }
    .ant-anchor .ant-anchor-link {
      padding-block: 0;
      padding-inline: 0;
    }
    .ant-anchor-ink {
      display: none !important;
    }
    a {
      font-size: 14px;
    }
  `,
}));
