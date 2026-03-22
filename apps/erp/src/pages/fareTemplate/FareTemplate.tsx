import { Alert, Flex } from '@slt/base-ui';
import { FareTemplateTabs } from './components/FareTemplateTabs';
import { useStyles } from './style';

/**
 * 运费收入模板
 */
export default function FareTemplate() {
  const { styles, cx } = useStyles();

  return (
    <Flex
      vertical
      className={cx(styles.fareTemplate, 'h-full w-full bg-white')}
    >
      <Alert
        className="mx-sm mt-sm"
        message="优先级说明：若存在多种规则，则指定分销商及平台资料设置运费模板>按分销商设置运费模板>按平台资料设置运费模板"
        type="info"
        showIcon
      />
      <FareTemplateTabs />
    </Flex>
  );
}
