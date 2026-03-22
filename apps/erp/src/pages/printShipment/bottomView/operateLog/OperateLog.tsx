import { routerMap } from '@/router/routerMap';
import { ERPOperateLogTabItemContent } from '@/components/biz/erpOperateLogTabItemContent/ERPOperateLogTabItemContent';
import { SystemLogType } from '@slt/utils';
import { usePrintShipmentContext } from '../../context/PageContext';

export const OperateLog = () => {
  const { selectedRow } = usePrintShipmentContext();
  const { id } = selectedRow || {};

  return (
    <ERPOperateLogTabItemContent
      operateModule={routerMap.printShipment.name}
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
    />
  );
};
