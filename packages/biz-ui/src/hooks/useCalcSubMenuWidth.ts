import { useCallback, useEffect, useMemo, useState } from 'react';
import { isFirefox, isSafari } from '@slt/base-utils';
import type { MenuItemDTO } from '@slt/services';

/**子菜单每列宽度 */
const columnWidth = 194;
/**每一行高度 */
const rowHeight = 32;
/**其他间距 */
const paddingNum = 8;

type Props = {
  /**总高度 */
  totalHeight: number;
  /**菜单 */
  menuList?: MenuItemDTO[];
};

/**火狐浏览器下计算菜单展开后的宽度
 * https://zentao.shuliantong.cn/bug-view-9007.html;
 * 火狐浏览器对flex的兼容性问题，flex-flow: column wrap；不计算排序后的宽的问题，
 *  https://blog.csdn.net/Shi_haoliu/article/details/137449372
 */
export const useCalcSubMenuWidth = (props: Props) => {
  const { totalHeight = 0, menuList = [] } = props;
  const [width, setWidth] = useState<string | number>('auto');

  const isFirefoxBrowser = useMemo(() => isFirefox(), []);
  const isSafariBrowser = useMemo(() => isSafari(), []);

  /**计算每个组的高度
   * 每个组包含：标题（32px）+ 子项（32px * 子项数量）+ 最后一个子项的marginBottom（8px，如果有子项）
   */
  const computeGroupHeight = useCallback((group: MenuItemDTO): number => {
    const children = group?.children || [];
    const childrenCount = children.length;
    // 标题高度 + 子项高度 + 最后一个子项的marginBottom（如果有子项）
    return (
      rowHeight +
      rowHeight * childrenCount +
      (childrenCount > 0 ? paddingNum : 0)
    );
  }, []);

  const computeWidth = useCallback(() => {
    if (!menuList || menuList.length === 0) {
      setWidth('auto');
      return;
    }

    // 计算每个组的高度
    const groupHeights = menuList.map(computeGroupHeight);

    // 可用高度 = 总高度 - 顶部padding
    const availableHeight = Math.max(totalHeight - paddingNum, rowHeight);

    // 按组分配列
    let currentColumnHeight = 0;
    let columnCount = 1;

    for (const groupHeight of groupHeights) {
      // 如果当前列放不下这个组，换到下一列
      if (currentColumnHeight + groupHeight > availableHeight) {
        columnCount++;
        currentColumnHeight = groupHeight;
      } else {
        currentColumnHeight += groupHeight;
      }
    }

    const result = columnCount * columnWidth;
    setWidth(result);
  }, [computeGroupHeight, menuList, totalHeight]);

  useEffect(() => {
    if ((isFirefoxBrowser || isSafariBrowser) && totalHeight) {
      computeWidth();
    }
  }, [computeWidth, isFirefoxBrowser, isSafariBrowser, totalHeight]);

  return {
    width,
  };
};
