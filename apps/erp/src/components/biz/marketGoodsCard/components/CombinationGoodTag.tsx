import { Popover, Table, Tag, type TableColumnType } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  basicGoodsCombinationDetailId,
  type BasicGoodsCombinationDetailIdDTO,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateCombinationGoodsPrice, GoodsCombineType } from '@slt/utils';

type Props = {
  /** 组合商品id，查询组合品明细 */
  id?: string;
  /** 组合商品类型 */
  combinationType?: GoodsCombineType;
  /** 组合商品最低分销价 */
  distributionPrice?: string;
};

const columns: TableColumnType<
  BasicGoodsCombinationDetailIdDTO & { calculatedUnitPrice?: number }
>[] = [
  { title: '商品名称', dataIndex: 'goodsName', key: 'goodsName' },
  { title: 'ISBN', dataIndex: 'isbn', key: 'isbn' },
  { title: '图书名称', dataIndex: 'bookName', key: 'bookName' },
  { title: '出版社', dataIndex: 'publisherName', key: 'publisherName' },
  { title: '定价', dataIndex: 'pricingPrice', key: 'pricingPrice' },
  { title: '数量', dataIndex: 'goodsNum', key: 'goodsNum' },
  {
    title: '单价',
    dataIndex: 'unitPrice',
    key: 'unitPrice',
  },
  {
    title: '是否赠品',
    dataIndex: 'gift',
    key: 'gift',
    render: (value) => (value ? '是' : '否'),
  },
];

/**
 * 选品市场商品卡片组合商品标签
 */
export const CombinationGoodTagComponent = ({
  id,
  distributionPrice,
}: Omit<Props, 'combinationType'>) => {
  const hasLoadedRef = useRef(false);
  // popover改为受控，因为table拖拽表头会导致popover触发关闭
  const [open, setOpen] = useState(false);
  const isHoveringRef = useRef(false);
  const isDraggingRef = useRef(false);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const leaveTimerRef = useRef<number | null>(null);

  const {
    data: combinationGoodsDetail,
    isLoading: loading,
    reload,
  } = useQuery(basicGoodsCombinationDetailId({ id: id ?? '' }), {
    queryOptions: {
      enabled: false,
    },
  });

  // 使用尾差法计算单价
  const processedGoodsDetail = useMemo(() => {
    // 当分销价=-1/-2时，设置为undefined
    if (Number(distributionPrice) === -1 || Number(distributionPrice) === -2) {
      return combinationGoodsDetail?.map((item) => ({
        ...item,
        unitPrice: undefined,
      }));
    }

    return calculateCombinationGoodsPrice(
      combinationGoodsDetail,
      distributionPrice ?? 0,
    );
  }, [combinationGoodsDetail, distributionPrice]);

  useEffect(() => {
    if (combinationGoodsDetail) {
      hasLoadedRef.current = true;
    }
  }, [combinationGoodsDetail]);

  const ensureOpenWithData = useCallback(() => {
    setOpen(true);
    if (!loading && !hasLoadedRef.current && id) {
      void reload();
    }
  }, [id, loading, reload]);

  const handleMouseEnter = useCallback(() => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }

    isHoveringRef.current = true;
    ensureOpenWithData();
  }, [ensureOpenWithData]);

  const handleMouseLeave = useCallback((event: React.MouseEvent) => {
    const related = event.relatedTarget as Node | null;
    const withinTrigger = triggerRef.current?.contains(related ?? null);
    const withinOverlay = overlayRef.current?.contains(related ?? null);

    // 鼠标仍在 trigger 或 overlay 内时，不关闭
    if (withinTrigger || withinOverlay) {
      return;
    }

    isHoveringRef.current = false;
    const stillPressing = (event.buttons ?? 0) !== 0;

    if (isDraggingRef.current || stillPressing) {
      return;
    }

    const LEAVE_DELAY_MS = 250;
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      if (!isHoveringRef.current && !isDraggingRef.current) {
        setOpen(false);
      }
    }, LEAVE_DELAY_MS);
  }, []);

  const handleMouseDownCapture = useCallback(() => {
    isDraggingRef.current = true;
  }, []);

  useEffect(() => {
    const handleMouseUp = (event: MouseEvent) => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        const target = event.target as Node | null;
        const insideTrigger = triggerRef.current?.contains(target ?? null);
        const insideOverlay = overlayRef.current?.contains(target ?? null);
        const shouldKeepOpen = insideTrigger || insideOverlay;

        if (shouldKeepOpen) {
          isHoveringRef.current = true;
          setOpen(true);
        } else if (!isHoveringRef.current) {
          setOpen(false);
        }
      }
    };

    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      if (leaveTimerRef.current) {
        window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
    };
  }, []);

  return (
    <span
      ref={triggerRef}
      onClick={(e) => e.stopPropagation()}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Popover
        trigger="hover"
        open={open}
        placement="top"
        content={
          <div
            ref={overlayRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDownCapture={handleMouseDownCapture}
          >
            <Table
              scroll={{ x: 720 }}
              id="combinationGoodsDetailTable"
              size="small"
              pagination={false}
              dataSource={processedGoodsDetail}
              columns={columns}
            />
          </div>
        }
        arrow={false}
      >
        <span>
          <Tag color="blue">组</Tag>
        </span>
      </Popover>
    </span>
  );
};

export const CombinationGoodTag = ({
  id,
  combinationType,
  distributionPrice,
}: Props) => {
  if (combinationType === GoodsCombineType.组合) {
    return (
      <CombinationGoodTagComponent
        id={id}
        distributionPrice={distributionPrice}
      />
    );
  }
  return null;
};
