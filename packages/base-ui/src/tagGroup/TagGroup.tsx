/* eslint-disable react/no-array-index-key */
import { Popover, Tag } from 'antd';
import RcOverflow from 'rc-overflow';
import type { CSSProperties, HTMLAttributes, MouseEvent } from 'react';
import { useCallback, useMemo } from 'react';
import type { TagGroupData, TagGroupProps } from './types';

const defaultGap = 8;

/**
 * 标签组
 *
 * - 超出个数会变为`+n`计数
 */
export const TagGroup = (props: TagGroupProps) => {
  const {
    className,
    value: dataSource,
    color,
    gap = defaultGap,
    closable = false,
    onChange,
  } = props;

  const tagStyle = useMemo((): CSSProperties => {
    return { marginInlineEnd: gap };
  }, [gap]);

  const renderItemWrapper = useCallback((p: HTMLAttributes<HTMLDivElement>) => {
    const { style, ...restProps } = p;
    return <div {...restProps} style={{ ...style, display: 'inline-block' }} />;
  }, []);

  const handleCloseTag = useCallback(
    (e: MouseEvent<HTMLElement>, closed: TagGroupData) => {
      e.preventDefault();

      const newList = dataSource?.filter((r) => r.key !== closed.key) ?? [];
      onChange?.(newList, closed);
    },
    [dataSource, onChange],
  );

  const renderHiddenTags = useCallback(
    (omittedTags: Array<TagGroupData>) => {
      return (
        <div className="flex flex-wrap">
          {omittedTags.map((tag) => (
            <Tag
              style={tagStyle}
              key={tag.key}
              color={color}
              closable={closable}
              onClose={(e) => {
                handleCloseTag(e, tag);
              }}
            >
              {tag.label}
            </Tag>
          ))}
        </div>
      );
    },
    [closable, color, handleCloseTag, tagStyle],
  );

  const renderItem = useCallback(
    (tag: TagGroupData) => {
      return (
        <Tag
          key={tag.key}
          style={tagStyle}
          color={color}
          closable={closable}
          onClose={(e) => {
            handleCloseTag(e, tag);
          }}
        >
          {tag.label}
        </Tag>
      );
    },
    [closable, color, handleCloseTag, tagStyle],
  );

  const renderRest = useCallback(
    (omittedTags: Array<TagGroupData>) => {
      return (
        <Popover content={renderHiddenTags(omittedTags)} placement="bottom">
          <Tag style={tagStyle} color={color}>
            +{omittedTags.length}
          </Tag>
        </Popover>
      );
    },
    [color, renderHiddenTags, tagStyle],
  );

  return (
    <RcOverflow<TagGroupData>
      className={className}
      data={dataSource}
      itemComponent={renderItemWrapper}
      renderItem={renderItem}
      renderRest={renderRest}
      maxCount="responsive"
    />
  );
};
