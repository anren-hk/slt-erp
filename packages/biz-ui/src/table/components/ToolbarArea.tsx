import { Condition, Flex } from '@slt/base-ui';

type Props = {
  style?: React.CSSProperties;
  toolbar?: {
    left?: React.ReactNode;
    right?: React.ReactNode;
    top?: React.ReactNode;
  } | null;
};

/**
 *
 * 业务页面table组件的操作栏
 * 包括了左侧新增，批量等操作；右侧导出，打印等功能
 */
export const ToolbarArea = (props: Props) => {
  const { style, toolbar } = props;

  const onlyRight = !toolbar?.left && !!toolbar?.right;

  const justify = onlyRight ? 'flex-end' : 'space-between';

  return (
    <Flex vertical gap={8} className="ant-row-clickRowNotSave">
      <Condition visible={!!toolbar?.top}>{toolbar?.top}</Condition>
      <Flex justify="space-between" flex={1} style={style}>
        <Flex flex={1} justify={justify}>
          <Condition visible={!!(toolbar?.left || toolbar?.right)}>
            <Flex flex={1}>{toolbar?.left}</Flex>
            <Flex justify="flex-end" align="center">
              {toolbar?.right}
            </Flex>
          </Condition>
        </Flex>
      </Flex>
    </Flex>
  );
};
