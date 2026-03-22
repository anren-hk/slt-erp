import {
  Button,
  Condition,
  Flex,
  SearchOutlined,
  Typography,
  type InputRef,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { createStyles } from 'antd-style';
import { IsbnTableSelect } from '../IsbnTableSelect/IsbnTableSelect';
import { OfficialGoodsType, type BooksVO } from '@slt/services';
import { useRef } from 'react';

type Props = {
  type: 'add' | 'edit' | 'view';
  goodsType: OfficialGoodsType | '';
  goodsTypeOptions: CommonRecord[];
  selectedBook?: { id: string; isbn: string; name: string };
  isAlreadySelectedBookInfo: boolean;
  isSelectedBookInfo: boolean;
  isAlreadyBookGoods?: boolean;
  isDraft?: boolean;
  distributionType: string;
  onSelectGoodsType: (value: OfficialGoodsType) => void;
  handleSelectedBookInfo: (value: string, selected: BooksVO) => void;
};

export const GoodsType = (props: Props) => {
  const {
    type,
    goodsType,
    goodsTypeOptions,
    selectedBook,
    isSelectedBookInfo,
    isAlreadyBookGoods,
    isDraft,
    distributionType,
    onSelectGoodsType,
    handleSelectedBookInfo,
  } = props;
  const inputRef = useRef<InputRef>(null);

  const isViewMode = type === 'view';

  const isAddMode = type === 'add';

  const isEditMode = type === 'edit';

  const isDistributionGood = distributionType === '2';

  const { styles } = useStyles();

  return (
    <Flex className={styles.rootContainer} vertical>
      <Typography.Title level={4}>商品类型</Typography.Title>

      <Flex gap="small" wrap>
        {goodsTypeOptions.map((item) => {
          const isActive = item.value === goodsType;
          return (
            <Condition
              key={item.value as string}
              visible={
                (!isDistributionGood &&
                  (isAddMode ||
                    (isEditMode && isDraft) ||
                    (isEditMode && !isAlreadyBookGoods))) ||
                isActive
              }
            >
              <Button
                onClick={() => onSelectGoodsType(item.value)}
                color={isActive ? 'primary' : 'default'}
                variant="outlined"
                className={isActive ? styles.active : ''}
              >
                {item.key}
              </Button>
            </Condition>
          );
        })}
        <Condition
          visible={isAddMode || isEditMode ? !isDistributionGood : false}
        >
          <Flex className="w-[375px]">
            <IsbnTableSelect
              inputRef={inputRef}
              isEditMode={isEditMode}
              isBookType={goodsType === OfficialGoodsType.图书}
              prefix={<SearchOutlined />}
              placeholder="按ISBN/图书名称快速搜索图书标品创建商品"
              onSelect={handleSelectedBookInfo}
            />
          </Flex>
        </Condition>
      </Flex>
      <Condition visible={isSelectedBookInfo}>
        <Flex gap={16}>
          <Typography.Text className={styles.selectedBookInfo}>
            已引用标品：ISBN：{selectedBook?.isbn}
          </Typography.Text>
          <Typography.Text className={styles.selectedBookInfo}>
            图书名称：{selectedBook?.name}
          </Typography.Text>
        </Flex>
      </Condition>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  rootContainer: {
    padding: `${token.paddingXS}px ${token.paddingMD}px`,
    backgroundColor: token.colorWhite,
  },
  active: {
    backgroundColor: `${token.colorPrimaryBg} !important`,
  },
  selectedBookInfo: {
    color: `${token.colorPrimary} !important`,
  },
}));
