export type DetailStatisticsDTO = {
  /** 入账金额 */
  inAmount: string;
  /** 入账笔数 */
  inCount: number;
  /** 出账金额 */
  outAmount: string;
  /** 出账笔数 */
  outCount: number;
};
export type DetailStatisticsProps = {
  statisticsInfo?: DetailStatisticsDTO;
  isDistributor: boolean;
};
