import { Badge, Flex, Tag, Typography } from '@slt/base-ui';
import { FieldErrorItem } from './FieldErrorItem';
import { useGoodsStoreInfoContext } from '../../context';

interface Props {
  config: Array<{
    moduleId: string;
    moduleName: string;
  }>;
  errorList: Record<
    string,
    Array<{
      name: string;
      error: string[];
    }>
  >;
}

export const FieldCheckInfo = (props: Props) => {
  const { config, errorList } = props;

  const { platformInfo } = useGoodsStoreInfoContext();

  const errorCount = Object.values(errorList).reduce((pre, cur) => {
    return (
      pre +
      cur.reduce((pre, cur) => {
        return pre + cur.error.length;
      }, 0)
    );
  }, 0);

  const handleJumpModule = (moduleId: string) => {
    const id = platformInfo?.id ? `${moduleId}-${platformInfo.id}` : moduleId;

    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Flex vertical className="h-full w-full">
      <Flex className="m-xs px-xs py-xxs">
        <Typography.Text className="text-base font-strong">
          {errorCount > 0 ? '错误提示' : '信息已完善'}
        </Typography.Text>
        {errorCount > 0 ? (
          <Typography.Text className="text-base font-strong text-error">
            （{errorCount}）
          </Typography.Text>
        ) : null}
      </Flex>
      <Flex
        vertical
        flex={1}
        className="h-0 overflow-y-auto border-t border-solid border-border-secondary px-xs py-sm"
      >
        {config.map((item) => {
          return (
            <Flex vertical key={item.moduleId}>
              {errorList[item.moduleId]?.length ? (
                <FieldErrorItem
                  moduleName={item.moduleName}
                  errors={errorList[item.moduleId]}
                  onJumpModule={() => handleJumpModule(item.moduleId)}
                />
              ) : (
                <Flex
                  justify="space-between"
                  align="center"
                  className="cursor-pointer px-xs py-xxs"
                  onClick={() => handleJumpModule(item.moduleId)}
                >
                  <Typography.Text className="text-base">
                    {item.moduleName}
                  </Typography.Text>

                  <Typography.Text className="text-sm text-green-6">
                    完成
                  </Typography.Text>
                </Flex>
              )}
            </Flex>
          );
        })}
      </Flex>
    </Flex>
  );
};
