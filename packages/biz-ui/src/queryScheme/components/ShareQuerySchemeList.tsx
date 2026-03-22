import {
  CopyOutlined,
  Flex,
  IconFont,
  Spin,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import { useQuerySchemeContext } from '../hooks/useQuerySchemeContext';

/**共享查询方案 */
export const ShareQuerySchemeList = () => {
  const {
    shareSchemeList,
    isShareQuerySchemeLoading,
    onCopyQueryScheme,
    onUnshareQueryScheme,
  } = useQuerySchemeContext();

  return (
    <Spin spinning={isShareQuerySchemeLoading}>
      <Flex vertical gap={8}>
        {shareSchemeList?.length > 0 ? (
          shareSchemeList.map((item) => {
            return (
              <Flex
                key={item.id}
                align="center"
                justify="space-between"
                className="px-sm"
              >
                <Flex className="flex-1">
                  <Typography.Text>
                    {item.schemeName}
                    <span className="pl-xs text-description">
                      (共享人：{item.shareUserName || '-'})
                    </span>
                  </Typography.Text>
                </Flex>
                <Flex className="pl-xs text-base text-description">
                  {item.selfFlag ? (
                    <IconFont
                      type="icon-bugongxiang"
                      title="取消共享"
                      className="cursor-pointer text-lg hover:text-primary"
                      onClick={() => onUnshareQueryScheme(item)}
                    />
                  ) : (
                    <CopyOutlined
                      title="复制到我的方案"
                      className="cursor-pointer hover:text-primary"
                      onClick={() => onCopyQueryScheme(item)}
                    />
                  )}
                </Flex>
              </Flex>
            );
          })
        ) : (
          <TypographyV2.Text className="pl-sm text-description">
            暂无共享查询方案
          </TypographyV2.Text>
        )}
      </Flex>
    </Spin>
  );
};
