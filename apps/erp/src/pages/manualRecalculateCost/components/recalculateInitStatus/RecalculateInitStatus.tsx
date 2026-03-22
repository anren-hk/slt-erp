import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import { Flex, Typography, Image, FileDoneOutlined } from '@slt/base-ui';
import { OperationLogModal } from '@slt/biz-ui';
import { SystemLogType, manualRecalculateCost } from '@slt/utils';

export const RecalculateInitStatus = () => {
  const { tenantId = 0 } = useUserInfo() || {};

  return (
    <Flex vertical justify="center" align="center" className="relative h-full">
      <Flex
        justify="flex-end"
        className="absolute right-0 top-[24px] mb-base w-full px-lg"
      >
        <OperationLogModal
          triggerText={
            <Flex gap={4} align="center" className="text-base">
              <FileDoneOutlined />
              操作日志
            </Flex>
          }
          operateModule={routerMap.manualRecalculateCost.name}
          searchSource={SystemLogType.ERP}
          id={String(tenantId)}
          tableId="1736304150"
        />
      </Flex>
      <Image
        preview={false}
        src={manualRecalculateCost}
        width={241}
        height={152}
      />
      <Flex vertical gap={24} className="mt-lg w-[880px]">
        <Flex vertical gap={12}>
          <Typography.Title level={4}>
            一、系统当前使用什么成本算法
          </Typography.Title>
          <Typography.Text className="text-base">
            目前系统的商品仅支持移动加权平均算法，且为分仓成本，即每个仓库的成本不同，如A商品在北京仓成本均价为6元，在成都仓成本均价为5元
          </Typography.Text>
        </Flex>
        <Flex vertical gap={12}>
          <Typography.Title level={4}>
            二、什么情况下需要手工核算成本
          </Typography.Title>
          <Typography.Text className="text-base">
            成本一般情况下都是即时核算，也就是做入库或出库单据后，在单据查询/销售报表/利润表等地方都可以查看最新成本，但是当出现以下几种情况时，系统会按照T+1来执行成本重算逻辑，此时系统里面当天查看到的成本均不是最新成本，需要等当晚执行重算后第二天才更新正确
          </Typography.Text>
          <Typography.Text className="text-base text-warning">
            *需要成本重算的特殊场景：产生业务后修改期初库存数量及成本/插入单据/修改单据/删除单据
          </Typography.Text>
          <Typography.Text className="text-base text-error">
            *因此：当出现上述特殊场景，而您又需要当天即时查看最新成本时，可通过手工的方式来核算成本获得最新成本均价
          </Typography.Text>
        </Flex>
        <Flex vertical gap={12}>
          <Typography.Title level={4}>
            三、手工核算成本时的注意点
          </Typography.Title>
          <Typography.Text className="text-base">
            为了保证成本核算的准确性，成本核算过程中，系统不允许修改期初库存及成本/插入单据/修改单据/删除单据
          </Typography.Text>
          <Typography.Text className="text-base">
            影响单据范围包含：采购入库单、采购退货单、销售出库单、销售退货单、调拨出库单、调拨入库单、报损单、报溢单、成本调价单、其他出库单、其他入库单
          </Typography.Text>
        </Flex>
      </Flex>
    </Flex>
  );
};
