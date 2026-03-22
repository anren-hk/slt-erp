import { routerMap } from '@/router/routerMap';
import {
  AutoComplete,
  Button,
  Flex,
  Input,
  Popover,
  SearchOutlined,
} from '@slt/base-ui';
import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import { InputPopoverContent } from './InputPopoverContent';
import { useStyles } from './MarketInput.styles';
import { useLatestTenSearchKeywords } from './useLatestTenSearchKeywords';
import { useRecommendList } from './useRecommendList';

export const MarketInput = (props: {
  defaultValue?: string;
  inputStyle?: CSSProperties;
  autoCompleteStyle?: CSSProperties;
}) => {
  const { defaultValue, inputStyle, autoCompleteStyle = {} } = props;

  const [keyword, setKeyword] = useState(defaultValue ?? '');
  const [open, setOpen] = useState(false);
  const [autoCompleteOpen, setAutoCompleteOpen] = useState(false);

  const { data: recommendList } = useRecommendList({ keyword });

  const options = useMemo(
    () => recommendList?.map((keyword) => ({ value: keyword })),
    [recommendList],
  );

  const { styles } = useStyles();

  const { saveKeyword } = useLatestTenSearchKeywords();

  const handleChange = useCallback(
    (value: string) => {
      setKeyword(value);
      if (keyword && !value) {
        setOpen(false);
      }
    },
    [keyword],
  );

  const handleSelect = useCallback(
    (value: string) => {
      saveKeyword(value);
      window.location.href = `${routerMap.marketSearch.route}?keyword=${value}`;
    },
    [saveKeyword],
  );

  const handleInputSearch = useCallback(() => {
    handleSelect(keyword);
  }, [handleSelect, keyword]);

  const acOpen = useMemo(
    () => !!keyword && autoCompleteOpen,
    [autoCompleteOpen, keyword],
  );

  return (
    <Flex justify="center">
      <Popover
        open={!!(!keyword && open)}
        onOpenChange={setOpen}
        content={<InputPopoverContent />}
        placement="bottomLeft"
        trigger={['click']}
      >
        <AutoComplete
          value={keyword}
          open={acOpen}
          onDropdownVisibleChange={setAutoCompleteOpen}
          onChange={handleChange}
          options={options}
          onSelect={handleSelect}
          rootClassName={styles.autoComplete}
          style={{ ...autoCompleteStyle }}
        >
          <Input
            className={styles.input}
            style={inputStyle}
            prefix={<span className={styles.inputPrefix}>找商品</span>}
            suffix={
              <Button
                onClick={handleInputSearch}
                style={{ borderRadius: 19, width: 72 }}
                type="primary"
                icon={<SearchOutlined style={{ fontSize: 18 }} />}
              />
            }
            placeholder="输入商品名称、ISBN搜索"
            onPressEnter={handleInputSearch}
          />
        </AutoComplete>
      </Popover>
    </Flex>
  );
};
