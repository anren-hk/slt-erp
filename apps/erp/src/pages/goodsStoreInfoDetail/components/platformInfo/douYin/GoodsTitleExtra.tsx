import { Flex, Typography } from '@slt/base-ui';
import { douYinUrlConfig } from '../constants';

export const GoodsTitleExtra = () => {
  return (
    <Flex vertical>
      <Flex>
        标题、图文描述是否违规自检工具：
        <Typography.Link href={douYinUrlConfig.complianceTool} target="_blank">
          合规自检工具
        </Typography.Link>
      </Flex>
      <Flex>
        标题不规范会引起商品下架，影响您的正常销售，请点击学习
        <Typography.Link
          href={douYinUrlConfig.publishSpecification}
          target="_blank"
        >
          商品发布规范
        </Typography.Link>
        认真填写
      </Flex>
    </Flex>
  );
};
