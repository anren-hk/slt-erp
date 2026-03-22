import {
  ApiSelect,
  Flex,
  Typography,
  useAuthProps,
  type ApiSelectProps,
  type IOption,
} from '@slt/base-ui';
import { basicSupplierMerchantSelectInput } from '@slt/services';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { getTagBySelect, type TagSelectType } from '@/utils/tags';
import { useState } from 'react';
import { twMerge } from 'tailwind-merge';

/**
 * 公共供应商选择组件
 * @author situ
 */
export const SupplierSelect = (
  props: Omit<ApiSelectProps, 'request'> & {
    request?: ApiSelectProps['request'];
    /** 协同tag的tip提示 */
    collaborateTagTip?: string;
    /** 是否需要输入框回显tag */
    isInputShowTag?: boolean;
  },
) => {
  const {
    collaborateTagTip,
    prefix: customPrefix,
    onChange,
    isInputShowTag = false,
    ...restProps
  } = props;
  const { hasAuth } = useAuthProps({ authId: '132' });
  const { openTab } = useOpenTab();
  const [prefix, setPrefix] = useState<JSX.Element>();

  const handleChange = (selectValue: unknown, option: TagSelectType) => {
    if (!isInputShowTag) {
      onChange?.(selectValue, option);
      return;
    }

    const prefixEle = getTagBySelect({
      option,
      collaborateTagTip,
      isSelectTag: false,
    });
    setPrefix(prefixEle);
    onChange?.(selectValue, option);
  };

  const getPrefix = () => {
    if (customPrefix) {
      return customPrefix;
    }
    if (isInputShowTag) {
      return prefix;
    }
  };

  return (
    <ApiSelect
      request={basicSupplierMerchantSelectInput}
      optionRender={(options) => {
        const { children, value, disabled = false } = options.data as IOption;
        const option = options.data;

        const labelName = children as string;

        const TagElement = getTagBySelect({ option });

        return (
          <Flex
            align="center"
            key={value}
            className={twMerge(disabled && 'opacity-25')}
          >
            {TagElement}
            <Typography.Text title={labelName}>{labelName}</Typography.Text>
          </Flex>
        );
      }}
      prefix={getPrefix()}
      {...restProps}
      extraNode={
        hasAuth ? (
          <Typography.Link
            onClick={() => {
              openTab(routerMap.supplierAdd.route);
            }}
          >
            新增供应商
          </Typography.Link>
        ) : undefined
      }
      onChange={handleChange}
    />
  );
};
