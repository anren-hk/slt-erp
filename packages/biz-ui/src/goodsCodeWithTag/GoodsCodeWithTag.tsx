import { Flex, Tag, TypographyV2 } from '@slt/base-ui';
import {
  DistributionTypeEnum,
  GoodsCombineType,
  PLACEHOLDER,
} from '@slt/utils';
import { isNil } from 'lodash-es';
import { useMemo, type ComponentProps } from 'react';

type BaseProps = {
  text?: string;
  /** 是否只显示分销标签 */
  distributionTagOnly?: boolean;
  /** 商品类型 */
  combineType?: GoodsCombineType;
  /** 分销类型 */
  distributionType?: DistributionTypeEnum;
};

type TextTypeProps = {
  type?: 'text';
  textProps?: ComponentProps<typeof TypographyV2.Text>;
};

type LinkTypeProps = {
  type: 'link';
  textProps?: ComponentProps<typeof TypographyV2.Link>;
};

type CopyableProp = ComponentProps<typeof TypographyV2.Text>['copyable'];

type Props = BaseProps & (TextTypeProps | LinkTypeProps);

/**
 * 带分销、组合标签的商品编码组件
 */
export const GoodsCodeWithTag = (props: Props) => {
  const {
    text,
    combineType,
    distributionType,
    distributionTagOnly = false,
  } = props;

  const isLinkType = (p: Props): p is BaseProps & LinkTypeProps =>
    p.type === 'link';

  const mergeClassName = (className?: string) =>
    ['w-0 flex-1', className].filter(Boolean).join(' ');
  const displayText = isNil(text) ? PLACEHOLDER : text;

  const normalizeCopyable = (copyable?: CopyableProp) => {
    if (!copyable) {
      return copyable;
    }
    return isNil(text) ? false : copyable;
  };

  const tagCom = useMemo(() => {
    /** 是否只显示分销标签 如果为true，则只显示分销标签，如果为false，则显示组合和分销标签 */
    if (distributionTagOnly) {
      if (distributionType === DistributionTypeEnum.Distribution) {
        return <Tag color="blue">分销</Tag>;
      }
      if (combineType === GoodsCombineType.组合) {
        return <Tag color="blue">组合</Tag>;
      }
      return null;
    }

    const tags = [];
    if (distributionType === DistributionTypeEnum.Distribution) {
      tags.push(
        <Tag key="distribution" color="blue">
          分销
        </Tag>,
      );
    }
    if (combineType === GoodsCombineType.组合) {
      tags.push(
        <Tag key="combine" color="blue">
          组合
        </Tag>,
      );
    }
    return tags;
  }, [distributionTagOnly, distributionType, combineType]);

  let content;
  if (isLinkType(props)) {
    const { copyable, className, ...restLinkProps } = props.textProps || {};
    content = (
      <TypographyV2.Link
        copyable={normalizeCopyable(copyable)}
        className={mergeClassName(className)}
        {...restLinkProps}
      >
        {displayText}
      </TypographyV2.Link>
    );
  } else {
    const { copyable, className, ...restTextProps } = props.textProps || {};
    content = (
      <TypographyV2.Text
        copyable={normalizeCopyable(copyable)}
        className={mergeClassName(className)}
        {...restTextProps}
      >
        {displayText}
      </TypographyV2.Text>
    );
  }

  return (
    <Flex align="center" title={text} className="w-full">
      <Flex className="flex-none">{tagCom}</Flex>
      {content}
    </Flex>
  );
};
