/***
 * 手工/下载并生成本地商品优化
 * 根据下载类型进行调用
 */
import { GlobalPollingTaskEnum } from '@/store/type';
import { useActions } from '@/store/system';

const BASIC_PREFIX = '/basic/item';

export const useDownloadNotice = () => {
  const { startPolling } = useActions();

  /**
   * 手工下载
   * 按时间：非进度条；下载完成可查看失败数据
   * 按链接下载：进度条；下载完成可下载失败数据，可复制，为店铺链接和失败原因，
   * 按ID下载：进度条，可复制，为店铺链接和失败原因，
   */

  /**
   * 下载并生成本地商品手工下载
   * 按时间：非进度条；下载完成可查看失败数据
   * 按链接下载：进度条；下载完成可下载失败数据，可复制，为店铺链接和失败原因，
   * 按ID下载：进度条，可复制，为店铺链接和失败原因，
   */
  const startDownload = (taskId?: string) => {
    if (!taskId) {
      return;
    }

    // 发起轮询
    startPolling(
      {
        request: {
          url: `${BASIC_PREFIX}/get/processing`,
          method: 'POST',
        },
        taskId: taskId,
        taskType: GlobalPollingTaskEnum.DOWNLOADGOODS,
        params: {
          processKey: taskId,
        },
        isFirstExec: true,
        successCondition: [
          {
            field: 'data.message',
            value: '商品同步完成',
          },
          {
            field: 'data.message',
            value: '商品同步失败',
          },
        ],
        interval: 5000,
      }, // 轮询间隔
    );
  };

  return {
    startDownload,
  };
};
