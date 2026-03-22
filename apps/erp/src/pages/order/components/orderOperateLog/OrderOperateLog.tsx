import { ERPOperateLogTabItemContent } from '@/components/biz/erpOperateLogTabItemContent/ERPOperateLogTabItemContent';
import type { TableProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { SystemLogType } from '@slt/utils';

type Props = {
  id?: string;
  operateModule: string;
  /**Table额外属性 */
  tableProps?: Partial<TableProps<CommonRecord>>;
  /**是否显示刷新
   * @default false
   */
  showReloadBtn?: boolean;
};

export const OrderOperateLog = (props: Props) => {
  const { id, operateModule, tableProps = {}, ...rest } = props;

  return (
    <ERPOperateLogTabItemContent
      operateModule={operateModule}
      searchSource={SystemLogType.ERP}
      recordId={id}
      formateColumns={(list) =>
        list.filter(
          (item) =>
            ![
              'operateMobile',
              'operateUserType',
              'operateIp',
              'operateTerminal',
              'operateModule',
            ].includes(item.key),
        )
      }
      tableProps={tableProps}
      {...rest}
    />
  );
};
