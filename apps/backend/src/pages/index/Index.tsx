import { Col, Flex, Row } from '@slt/base-ui';
import { useStyles } from './Index.styles';
import { useGlobalMenuList } from '@/store/system';
import { CommonFunctions } from '@slt/biz-ui';
import OrderDataSummary from './components/OrderDataSummary';
import { AmountToAndGoodsData } from './components/AmountToAndGoodsData';
import { MoreContent } from './components/MoreContent';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useCallback } from 'react';

export default function Index() {
  const { styles } = useStyles();
  const menuList = useGlobalMenuList();
  const { openTab } = useOpenTab();

  /** 点击常用功能跳转对应页面 */
  const handleClickFuncToPage = useCallback(
    (router: string) => {
      openTab(router);
    },
    [openTab],
  );

  return (
    <Flex
      vertical
      gap={8}
      className={`overflow-y-auto overflow-x-hidden ${styles.indexPage}`}
    >
      <Row>
        <Col span={24}>
          <div className={styles.card} style={{ width: '100%' }}>
            <CommonFunctions
              menuList={menuList}
              onClickFunc={handleClickFuncToPage}
            />
          </div>
        </Col>
      </Row>
      <Row>
        <Col span={24}>
          <div className={styles.card}>
            <OrderDataSummary />
          </div>
        </Col>
      </Row>

      <AmountToAndGoodsData />

      <Row>
        <Col span={24}>
          <div className={`${styles.card} `}>
            <MoreContent />
          </div>
        </Col>
      </Row>
    </Flex>
  );
}
