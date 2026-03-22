import {
  Anchor,
  Checkbox,
  Col,
  Condition,
  Flex,
  Partition,
  Row,
} from '@slt/base-ui';
import { getPinyinLetter } from '@slt/utils';
import { useMemo } from 'react';
import { useStyles } from './styles';

type Props = {
  alphabeticalSorting?: boolean;
  options: { label: string; value: string }[];
  searchWord?: string;
  onSingleChange: (option: {
    label: string;
    value: string;
    checked: boolean;
  }) => void;
};

const colSize = { xs: 8, sm: 8, md: 8, lg: 6, xl: 4, xxl: 4 };

const unrecognizedLetter = '#';

export const GridLayoutCheckboxes = (props: Props) => {
  const {
    options,
    searchWord,
    alphabeticalSorting = false,
    onSingleChange,
  } = props;

  const { styles, cx } = useStyles();

  const pathname = `${window.location.origin}${window.location.pathname}`;

  const uniqueId = useMemo(() => {
    // 当同一个页面渲染多个，anchor跳转就有问题
    // 用时间戳区分id
    return Date.now().toString();
  }, []);

  // 如果需要按拼音字母分组，则需要将 options 按拼音字母分组
  const groupedOptions = useMemo(() => {
    const result = options
      .map((option) => {
        const pinyin = getPinyinLetter(option.label).toLowerCase();
        const ChineseAndEnglishReg = /[\u4e00-\u9fa5a-zA-Z]/;
        return {
          ...option,
          // 判断是否以英文或者中文开头
          pinyin: ChineseAndEnglishReg.test(option.label?.[0] ?? '')
            ? pinyin
            : '',
        };
      })
      .sort((a, b) => a.pinyin.localeCompare(b.pinyin))
      .reduce<[string, { label: string; value: string }[]][]>((acc, item) => {
        // 特殊字符无法转成拼音或字母的用'#'号 参考的微信联系人列表
        const firstLetter = item.pinyin[0] ?? unrecognizedLetter;
        // 仅保留 label 和 value属性
        const newItem = { label: item.label, value: item.value };
        if (!acc.find(([letter]) => letter === firstLetter)) {
          acc.push([firstLetter, [newItem]]);
        } else {
          acc.find(([letter]) => letter === firstLetter)?.[1].push(newItem);
        }
        return acc;
      }, []);
    if (result?.[0]?.[0] === unrecognizedLetter && result.length > 1) {
      const firstElement = result.shift();
      firstElement && result.push(firstElement);
    }
    return result;
  }, [options]);

  return (
    <Flex className="relative w-full">
      <Flex flex={1}>
        <Condition visible={!alphabeticalSorting}>
          <CheckboxLayout
            options={options}
            searchWord={searchWord}
            onSingleChange={onSingleChange}
          />
        </Condition>
        <Condition visible={alphabeticalSorting}>
          <Flex vertical className="w-full">
            {groupedOptions.map(([letter, options]) => {
              return (
                <Partition
                  key={letter}
                  title={letter?.toUpperCase?.()}
                  id={`${uniqueId}-${letter}`}
                  titleClassName="!text-base"
                >
                  <CheckboxLayout
                    options={options}
                    searchWord={searchWord}
                    onSingleChange={onSingleChange}
                  />
                </Partition>
              );
            })}
          </Flex>
        </Condition>
      </Flex>
      <Condition visible={alphabeticalSorting}>
        <Anchor
          className={cx(styles.anchor, 'fixed right-[16px] top-1/4')}
          items={groupedOptions.map(([letter]) => {
            return {
              key: letter,
              href: `${pathname}#${uniqueId}-${letter}`,
              title: letter?.toUpperCase?.(),
            };
          })}
        />
      </Condition>
    </Flex>
  );
};

function CheckboxLayout(props: {
  options: { label: string; value: string }[];
  searchWord?: string;
  onSingleChange: (option: {
    label: string;
    value: string;
    checked: boolean;
  }) => void;
}) {
  const { options, searchWord, onSingleChange } = props;

  const renderTitleWithSearch = (title: string, searchWord?: string) => {
    if (searchWord && title.toLowerCase().includes(searchWord.toLowerCase())) {
      const index = title.toLowerCase().indexOf(searchWord.toLowerCase());
      const before = title.slice(0, index);
      const highlightStr = title.slice(index, index + searchWord.length);
      const after = title.slice(index + searchWord.length);

      return (
        <span>
          {before}
          <span style={{ color: 'red' }}>{highlightStr}</span>
          {after}
        </span>
      );
    }
    return title;
  };

  return (
    <Row className="w-full">
      {options?.map((option) => (
        <Col key={option.value} className="mb-base" {...colSize}>
          <Checkbox
            onChange={(e) =>
              onSingleChange({
                label: option.label,
                value: option.value,
                checked: e.target.checked,
              })
            }
            key={option.value}
            value={option.value}
          >
            {renderTitleWithSearch(option.label, searchWord)}
          </Checkbox>
        </Col>
      ))}
    </Row>
  );
}
