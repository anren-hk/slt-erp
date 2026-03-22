import { Flex, Typography } from '@slt/base-ui';
import { taoBaoUrlConfig } from '../constants';

export const GoodsTitleExtra = () => {
  return (
    <Flex vertical>
      <Flex>
        1. 标题和描述关键词是否违规自检工具：
        <Typography.Link href={taoBaoUrlConfig.complianceTool} target="_blank">
          商品合规工具
        </Typography.Link>
      </Flex>
      <Flex>
        2. 标题直接影响商品的搜索曝光机会，请
        <Typography.Link
          href={taoBaoUrlConfig.publishSpecification}
          target="_blank"
        >
          点击查看详情
        </Typography.Link>
        学习标题填写规范及优化知识
      </Flex>
      <Flex>
        3.
        即日起，标题中请勿使用制表符、换行符，若填入制表符、换行符，系统将自动替换成空格
      </Flex>
    </Flex>
  );
};
