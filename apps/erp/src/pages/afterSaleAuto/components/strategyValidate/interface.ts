export interface StrategyValidateProps {
  /**
   * 验证成功的回调
   */
  onSuccess?: (code: string) => void;
  /**
   * 触发元素
   */
  trigger?: React.ReactNode;
}
