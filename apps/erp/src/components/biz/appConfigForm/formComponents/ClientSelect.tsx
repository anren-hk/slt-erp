import {
  ApiSelect,
  Flex,
  Typography,
  useAuthProps,
  type ApiSelectProps,
  type IOption,
} from '@slt/base-ui';
import { basicDistributorMerchantSelectInput } from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { getTagBySelect, type TagSelectType } from '@/utils/tags';
import { useCallback, useRef, useState } from 'react';

/**
 * 公共客户选择组件
 * 彬彬 todo: labelRender 会导致多选时，在输入框中点击移除时，label 会变成 reactNode（labelRender 包装）
 * @author situ
 */
export const ClientSelect = (
  props: Omit<ApiSelectProps, 'request'> & {
    request?: ApiSelectProps['request'];
    /** 协同tag的tip提示，下拉不展示，只回显展示 */
    collaborateTagTip?: string;
    /** 店铺tag的tip提示，下拉不展示，只回显展示 */
    shopTagTip?: string;
    /** 是否需要输入框回显tag */
    isInputShowTag?: boolean;
  },
) => {
  const {
    collaborateTagTip,
    shopTagTip,
    onChange,
    isInputShowTag = false,
    ...restProps
  } = props;
  const { hasAuth } = useAuthProps({ authId: '123' });
  const { openTab } = useOpenTab();
  const selectedOptionsRef = useRef<Map<string, TagSelectType>>(new Map());

  const handleChange = (selectValue: unknown, option: TagSelectType) => {
    if (!isInputShowTag) {
      onChange?.(selectValue, option);
      return;
    }

    if (Array.isArray(option)) {
      // 多选情况
      option.forEach((opt) => {
        if (opt?.value) {
          selectedOptionsRef.current.set(String(opt.value), opt);
        }
      });
    } else {
      selectedOptionsRef.current.set(String(option.value), option);
    }

    onChange?.(selectValue, option);
  };

  const labelRender = useCallback(
    (props: { label: React.ReactNode; value: unknown }) => {
      const { label, value } = props;

      const option = selectedOptionsRef.current.get(String(value));

      if (option) {
        const TagElement = getTagBySelect({
          option,
          collaborateTagTip,
          shopTagTip,
          isSelectTag: false,
        });

        return (
          <Flex align="center" gap={4}>
            {TagElement}
            <span>{label}</span>
          </Flex>
        );
      }

      return <span>{label}</span>;
    },
    [collaborateTagTip, shopTagTip],
  );

  return (
    <ApiSelect
      request={basicDistributorMerchantSelectInput}
      optionRender={(options) => {
        const { children, value } = options.data as IOption;
        const option = options.data;

        const labelName = children as string;

        const TagElement = getTagBySelect({ option });
        return (
          <Flex align="center" key={value}>
            {TagElement}
            <Typography.Text title={labelName}>{labelName}</Typography.Text>
          </Flex>
        );
      }}
      labelRender={isInputShowTag ? labelRender : undefined}
      {...restProps}
      extraNode={
        hasAuth ? (
          <Typography.Link
            onClick={() => {
              openTab(routerMap.distributorAdd.route);
            }}
          >
            新增客户
          </Typography.Link>
        ) : undefined
      }
      onChange={handleChange}
    />
  );
};
