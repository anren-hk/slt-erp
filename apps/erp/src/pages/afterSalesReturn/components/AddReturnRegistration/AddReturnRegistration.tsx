import { Flex, Modal } from '@slt/base-ui';

import { omsAfterSaleReturnRegistrationLogisticsList } from '@slt/services';

import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';

import { net } from '@slt/net';

import { LogisticsList } from './LogisticsList';
import { MainContent } from './MainContent';
import type { LogisticsRecord } from './type';

const AddReturnRegistration = (props: {
  children: (showModal: () => void) => React.ReactNode;
}) => {
  const { children } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [tabItems, setTabItems] = useState([]);

  const [activeKey, setActiveKey] = useState('');

  const getLogisticsList = useCallback(
    (val = '') => {
      net
        .fetch(
          omsAfterSaleReturnRegistrationLogisticsList({ logisticsName: val }),
        )
        .then(({ data }) => {
          if (data?.length) {
            setActiveKey(data[0].id);
            setTabItems(
              data.map((item) => ({
                key: item.id,
                label: item.logisticsName,
              })),
            );
            if (!activeKey || !data.some((item) => item.id === activeKey)) {
              setActiveKey(data[0].id);
            }
          } else {
            setTabItems([]);
          }
        });
    },
    [activeKey],
  );

  useEffect(() => {
    if (modalOpen) {
      getLogisticsList();
    } else {
      setLogisticsData({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen]);

  const [logisticsData, setLogisticsData] = useState<{
    [key: string]: LogisticsRecord[];
  }>({});

  const handleAddRecord = (companyKey: string, record: LogisticsRecord) => {
    setLogisticsData((prev) => ({
      ...prev,
      [companyKey]: [...(prev[companyKey] || []), record],
    }));
  };

  const handleDeleteRecord = (companyKey: string, id: string) => {
    setLogisticsData((prev) => ({
      ...prev,
      [companyKey]: (prev[companyKey] || []).filter((item) => item.id !== id),
    }));
  };

  const handleTabChange = (key: string) => {
    setActiveKey(key);

    setLogisticsData((prev) => ({
      ...prev,
      [key]: prev[key] || [],
    }));
  };

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const activeName = useMemo(() => {
    return tabItems.find((item) => item.key == activeKey)?.label;
  }, [activeKey, tabItems]);

  const registrationQuantity = useMemo(() => {
    return Object.values(logisticsData).reduce(
      (acc, records) => acc + records.length,
      0,
    );
  }, [logisticsData]);

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="view"
        title="退件登记"
        open={modalOpen}
        size="l"
        width={1048}
        destroyOnClose
        onCancel={closeModal}
        footer={false}
      >
        <Flex className="w-full overflow-hidden">
          <div className="w-[280px]">
            <LogisticsList
              tabItems={tabItems}
              activeKey={activeKey}
              onChange={handleTabChange}
              getLogisticsList={getLogisticsList}
            />
          </div>

          <MainContent
            records={logisticsData[activeKey] || []}
            activeKey={activeKey}
            activeName={activeName}
            registrationQuantity={registrationQuantity}
            onAddRecord={(record) => {
              handleAddRecord(activeKey, {
                ...record,
                logisticsCompany:
                  tabItems.find((item) => item.key === activeKey)?.label || '',
              });
            }}
            onDeleteRecord={(logisticsNumber) =>
              handleDeleteRecord(activeKey, logisticsNumber)
            }
            onRecordsUpdate={(updatedRecords) => {
              setLogisticsData((prev) => ({
                ...prev,
                [activeKey]: updatedRecords,
              }));
            }}
          />
        </Flex>
      </Modal>
    </Fragment>
  );
};

export default AddReturnRegistration;
