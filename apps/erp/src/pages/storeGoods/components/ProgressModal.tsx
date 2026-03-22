import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  CheckCircleOutlined,
  CloseCircleOutlined,
  Flex,
  Modal,
  Progress,
  Typography,
} from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import { basicItemCancelDownload, basicItemGetProcessing } from '@slt/services';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';

interface Props {
  showGoodsBtn?: boolean;
  open: boolean;
  title: string;
  finishTile: string;
  processKey: string;
  totalText: string;
  tableRef: RefObject<BizTableRef<any>>;
  close: () => void;
}

export const ProgressModal = (props: Props) => {
  const {
    showGoodsBtn = false,
    processKey,
    open,
    close,
    title,
    finishTile,
    totalText,
    tableRef,
  } = props;

  const [percent, setPercent] = useState(0);
  const [message, setMessage] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [successNum, setSuccessNum] = useState<number | null>(null);
  const [failNum, setFailNum] = useState<number | null>(null);

  const isPolling = useRef(false);

  const { openTab } = useOpenTab();

  const requestProgress = useCallback(async () => {
    const data = await net.fetch(basicItemGetProcessing({ processKey }));

    if (data.data) {
      const { currentPercent, total, failNum, message } = data.data;

      const currentTotal = currentPercent + (failNum || 0);

      setPercent(Math.round((currentTotal / total) * 100));
      setMessage((prev) => [...prev, message]);

      if (currentTotal === total) {
        isPolling.current = false;
        setFinished(true);
        setSuccessNum(currentPercent);
        setFailNum(failNum ?? null);

        tableRef.current?.reload();
      }
    } else {
      setFinished(true);
      tableRef.current?.reload();
      isPolling.current = false;
      setMessage(['未获取到进度']);
    }
  }, [processKey, tableRef]);

  useEffect(() => {
    let timer: number;

    const fetchProgress = async () => {
      if (!isPolling.current) {
        return;
      } // 如果不应该继续轮询则直接返回

      await requestProgress();

      if (isPolling.current) {
        // 检查是否应该继续轮询
        timer = setTimeout(fetchProgress, 500);
      }
    };

    if (open) {
      isPolling.current = true;
      fetchProgress();
    }

    return () => {
      isPolling.current = false;

      clearTimeout(timer);
      setFinished(false);
      setMessage([]);
      setPercent(0);
      setSuccessNum(null);
      setFailNum(null);
    };
  }, [open, requestProgress]);

  const { mutate: cancelDownload } = useMutation(basicItemCancelDownload);

  const handleCancelDownload = async () => {
    const { success, data } = await cancelDownload();

    if (success && data) {
      setFinished(true);
      isPolling.current = false;

      tableRef.current?.reload();
      close();
    }
  };

  const handleClickGoods = () => {
    openTab(routerMap.goodsInfo.route);
  };

  return (
    <Modal
      type="edit"
      title={finished ? finishTile : title}
      open={open}
      closable={false}
      footer={() => [
        !finished ? (
          <Button key="cancel" onClick={handleCancelDownload}>
            取消{totalText}
          </Button>
        ) : null,
        finished ? (
          <Button
            authId="951"
            key="record"
            onClick={() => {
              openTab(routerMap.productListingMgmt.route, {
                search: {
                  activeTab: 'storeProductListingRecords',
                },
              });
            }}
          >
            查看上/下架记录
          </Button>
        ) : null,
        finished ? (
          <Button key="ok" type="primary" onClick={close}>
            确认
          </Button>
        ) : null,
        finished && successNum && showGoodsBtn ? (
          <Button key="goods" onClick={handleClickGoods}>
            查看本地商品
          </Button>
        ) : null,
      ]}
    >
      <Flex vertical gap={8}>
        <Flex gap={16}>
          {finished && typeof successNum === 'number' ? (
            <Flex className="items-center gap-xxs text-base text-green-6">
              <CheckCircleOutlined size={20} />
              <Typography.Text className="text-green-6">
                {totalText}成功：{successNum}
              </Typography.Text>
            </Flex>
          ) : null}
          {finished && typeof failNum === 'number' ? (
            <Flex className="items-center gap-xxs text-base text-description">
              <CloseCircleOutlined size={20} />
              <Typography.Text>
                {totalText}失败：{failNum}
              </Typography.Text>
            </Flex>
          ) : null}
        </Flex>
        {!finished ? <Progress percent={percent} /> : null}
        <Typography.Text className="inline-flex h-[80px] overflow-y-auto whitespace-pre-wrap rounded-xs bg-fill p-xs">
          {message.join('\n')}
        </Typography.Text>
      </Flex>
    </Modal>
  );
};
