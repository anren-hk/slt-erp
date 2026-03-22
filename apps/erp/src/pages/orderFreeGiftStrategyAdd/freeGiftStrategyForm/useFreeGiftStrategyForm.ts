import type {
  OrderFreeGiftStairDTO,
  OrderFreeGiftStairListDTO,
  OrderStrategyFormValues,
  StrategyFormCommonProps,
} from '@/components/biz';
import { Form, msgInfo, type EditableTableRef } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  createRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type RefObject,
} from 'react';

export enum PromotionGoodsRange {
  '不限制商品' = 1,
  '指定规格编码' = 2,
  '指定店铺商品ID' = 3,
  '指定商品标签' = 4,
}

export enum PromotionType {
  '满数量送' = 1,
  '满金额送' = 2,
}

export const initStairInfo: OrderFreeGiftStairDTO[] = [
  {
    totalLimitation: false,
    giftData: [],
  },
];

export const useFreeGiftStrategyForm = (params: StrategyFormCommonProps) => {
  const { type, echoId } = params;

  const [form] = Form.useForm<OrderStrategyFormValues>();
  const giftType = Form.useWatch('giftType', form);
  const stairInfo = Form.useWatch('stairInfo', form);

  const isEdit = useMemo(() => type === 'edit', [type]);
  const promotionIsFullAmount = useMemo(
    () => giftType === PromotionType['满金额送'],
    [giftType],
  );

  const refList = useRef<RefObject<EditableTableRef>[]>([
    useRef<EditableTableRef>(null),
  ]);

  const handleUpdateFreeGiftList = useCallback(
    (idx: number, list?: OrderFreeGiftStairListDTO[]) => {
      const currentStairInfo: OrderFreeGiftStairDTO[] =
        form.getFieldValue('stairInfo');
      const newStairInfo = currentStairInfo?.reduce(
        (total: OrderFreeGiftStairDTO[], item, index) => {
          if (index === idx) {
            total.push({ ...item, giftData: list });
          } else {
            total.push(item);
          }
          return total;
        },
        [],
      );
      form.setFieldsValue({
        stairInfo: newStairInfo,
      });
    },
    [form],
  );

  /** 添加赠品判断勾选数量 */
  const handleAddModalCanClose = useCallback(
    (selectedGifts?: CommonRecord[]) => {
      if (selectedGifts && selectedGifts.length > 20) {
        msgInfo('最多选择 20 个赠品');
        return false;
      }
      return true;
    },
    [],
  );

  /** 添加赠品 */
  const handleAddStairFreeGift = useCallback(
    (selectedGifts: CommonRecord[], idx: number) => {
      const currentStairInfo: OrderFreeGiftStairDTO[] =
        form.getFieldValue('stairInfo');
      const newStairInfo = currentStairInfo?.reduce(
        (total: OrderFreeGiftStairDTO[], item, index) => {
          if (index === idx) {
            const { giftData = [] } = item;
            const newGiftData = selectedGifts.reduce(
              (giftTotal: OrderFreeGiftStairListDTO[], gift) => {
                const selectedGift = giftData.find(
                  (r) => r.skuId === gift.skuId,
                );
                if (selectedGift) {
                  // 已添加的赠品
                  giftTotal.push(selectedGift);
                } else {
                  giftTotal.push({
                    skuId: gift.id,
                    once: 1,
                    goodsSkuName: gift.goodsSkuName,
                    goodsSkuNo: gift.goodsSkuNo,
                    imgUrl: gift?.specPicUrlList[0]?.url,
                  });
                }

                return giftTotal;
              },
              [],
            );
            total.push({ ...item, giftData: newGiftData });
          } else {
            total.push(item);
          }
          return total;
        },
        [],
      );

      form.setFieldsValue({
        stairInfo: newStairInfo,
      });
    },
    [form],
  );

  const handleDeleteStairFreeGift = useCallback(
    (idx: number, record: OrderFreeGiftStairListDTO) => {
      const currentStairInfo: OrderFreeGiftStairDTO[] =
        form.getFieldValue('stairInfo');
      const newStairInfo = currentStairInfo?.reduce(
        (total: OrderFreeGiftStairDTO[], item, index) => {
          if (index === idx) {
            const { giftData = [] } = item;

            total.push({
              ...item,
              giftData: giftData.filter((item) => item.skuId !== record.skuId),
            });
          } else {
            total.push(item);
          }
          return total;
        },
        [],
      );

      form.setFieldsValue({
        stairInfo: newStairInfo,
      });
    },
    [form],
  );

  const handleEchoFreeGift = useCallback(
    (idx: number) => {
      const currentStairInfo: OrderFreeGiftStairDTO[] =
        form.getFieldValue('stairInfo');
      return currentStairInfo?.[idx]?.giftData || [];
    },
    [form],
  );

  const handleAddStair = useCallback(() => {
    const newRef = createRef<EditableTableRef>();
    refList.current = [...refList.current, newRef];
  }, []);

  const handleDeleteStair = useCallback((idx: number) => {
    refList.current = refList.current.filter((_, index) => index !== idx);
  }, []);

  const handleEcho = useCallback((values: OrderStrategyFormValues) => {
    const { stairInfo = [] } = values;
    refList.current = stairInfo.map(() => createRef<EditableTableRef>());
  }, []);

  const handleValidate = useCallback(async () => {
    const tableRefList = refList.current;
    const allValidateRes = await Promise.all(
      tableRefList.map((r) => r.current?.validateFields()),
    );
    return allValidateRes.every((r) => !!r);
  }, []);

  useEffect(() => {
    form.setFieldsValue({
      stairInfo: initStairInfo,
    });
  }, [form]);

  return {
    isEdit,
    form,
    promotionIsFullAmount,
    stairInfo,
    refList: refList.current,
    echoId,
    handleValidate,
    handleUpdateFreeGiftList,
    handleDeleteStairFreeGift,
    handleAddStair,
    handleDeleteStair,
    handleAddStairFreeGift,
    handleEchoFreeGift,
    handleAddModalCanClose,
    handleEcho,
  };
};
