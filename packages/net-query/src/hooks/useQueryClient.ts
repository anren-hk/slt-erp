import type { QueryClient } from '@tanstack/react-query';
import { useQueryClient as tqUseQueryClient } from '@tanstack/react-query';

/**
 * 获取 QueryClient 实例，用于管理应用中的所有查询状态
 * @returns {QueryClient} QueryClient 实例，提供以下功能：
 * - 管理查询缓存和状态
 * - 手动触发数据刷新和失效
 * - 预取数据
 * - 管理查询重试和错误处理
 * - 全局查询配置
 */
export const useQueryClient = (): QueryClient => {
  return tqUseQueryClient();
};
