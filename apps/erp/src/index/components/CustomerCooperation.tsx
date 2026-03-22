import { Col, Flex, Row, Spin, Typography, message } from '@slt/base-ui';
import {
  OrderModule,
  TOPAGEERRORTIPS,
  findPagePath,
} from './SecondTodayRealTimeData';
import { useQuery } from '@slt/net-query';
import { erpHomePageCustomerCooperationData } from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useEffect, useState } from 'react';
import { useGlobalMenuList } from '@/store/system';

export const CustomerCooperation = () => {
  const { data, isLoading } = useQuery(erpHomePageCustomerCooperationData());
  const { openTab } = useOpenTab();
  const [pagePermission, setPagePermission] = useState({
    distributorMgmt: false,
    supplierMgmt: false,
  });
  const menuList = useGlobalMenuList();

  useEffect(() => {
    setPagePermission({
      distributorMgmt: findPagePath(menuList, '/distributorMgmt'),
      supplierMgmt: findPagePath(menuList, '/supplierMgmt'),
    });
  }, [menuList]);
  return (
    <div className="relative" style={{ height: '100%' }}>
      <div className="absolute left-[50%] top-[50%] z-[950] translate-x-[-50%] translate-y-[-50%]">
        <Spin spinning={isLoading}> </Spin>
      </div>
      <Flex gap={12} align="center">
        <Typography.Title level={4}>客户合作待办</Typography.Title>
      </Flex>
      <Row className="customerWrap mt-[16px]" gutter={8}>
        <Col span={12}>
          <div className="rounded-sm bg-[#F6FFF9] pb-[20px] pt-[20px]">
            <OrderModule
              title="待审核客户"
              numberData={data?.distributionPending}
              numColor="#000000E0"
              clickHandle={() => {
                if (pagePermission.distributorMgmt) {
                  openTab(routerMap.distributorMgmt.route, {
                    tabSearch: {
                      cooperateStatusList: [3],
                    },
                  });
                } else {
                  message.error(TOPAGEERRORTIPS);
                }
              }}
            />
          </div>
        </Col>
        <Col span={12}>
          <div className="rounded-sm bg-[#FFFAF2] pb-[20px] pt-[20px]">
            <OrderModule
              title="待审核供应商"
              numberData={data?.merchantPending}
              numColor="#000000E0"
              clickHandle={() => {
                if (pagePermission.supplierMgmt) {
                  openTab(routerMap.supplierMgmt.route, {
                    tabSearch: {
                      cooperateStatusList: [3],
                    },
                  });
                } else {
                  message.error(TOPAGEERRORTIPS);
                }
              }}
            />
          </div>
        </Col>
      </Row>
    </div>
  );
};
