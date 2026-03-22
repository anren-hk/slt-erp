import {
  Condition,
  Flex,
  Form,
  Input,
  msgSuccess,
  msgWarn,
  Table,
  TableOperationGroup,
  Typography,
  type InputRef,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsAfterSaleReturnRegistrationAdd,
  omsAfterSaleReturnRegistrationBatchUpdateRemark,
  omsPromptSoundGet,
} from '@slt/services';

import { useSetState } from 'ahooks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useAfterSalesReturnContext } from '../../context/PageContext';

import { TableDeleteConfirm } from '@slt/biz-ui';
import type { LogisticsRecord } from './type';
import { OrderDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';

export const MainContent = (props: {
  records: LogisticsRecord[];
  onAddRecord: (record: LogisticsRecord) => void;
  onDeleteRecord: (id: string) => void;
  onRecordsUpdate: (records: LogisticsRecord[]) => void;
  registrationQuantity: number;
  activeKey: string;
  activeName: string;
}) => {
  const {
    records,
    onAddRecord,
    onDeleteRecord,
    onRecordsUpdate,
    activeKey,
    activeName,
    registrationQuantity,
  } = props;
  const audioRef = useRef<HTMLAudioElement>(null);
  const [form] = Form.useForm<any>();
  const [oddNumberVal, setOddNumberVal] = useState<string>('');
  const oddNumberInputRef = useRef<InputRef>(null);
  const { mutate: omsAfterSaleReturnRegistrationAddMutate } = useMutation(
    omsAfterSaleReturnRegistrationAdd,
  );
  const { mutate: omsAfterSaleReturnRegistrationBatchUpdateRemarkMutate } =
    useMutation(omsAfterSaleReturnRegistrationBatchUpdateRemark);
  const { mutate: queryPromptSound } = useMutation(omsPromptSoundGet);
  /**成功提示音-base64 */
  const [successSound, setSuccessSound] = useState<string | undefined>(
    undefined,
  );
  /**失败提示音-base64*/
  const [errorSound, setErrorSound] = useState<string | undefined>(undefined);

  const { handleQuery, deleteMutate } = useAfterSalesReturnContext();

  useEffect(() => {
    form.setFieldsValue({
      relationList: records,
    });
  }, [form, records]);

  const handleRemarkChange = useCallback(
    (index: number, value: string) => {
      const newRecords = [...records];
      newRecords[index].remark = value;

      onRecordsUpdate?.(newRecords);
    },
    [onRecordsUpdate, records],
  );

  /**提示音播放 */
  const handlePaly = useCallback((audioUrl?: string) => {
    if (audioUrl && audioRef.current) {
      const audioElement = audioRef.current;
      audioElement.src = `data:audio/mp3;base64,${audioUrl}`;
      audioElement?.play();
    }
  }, []);

  /**获取失败提示音-type=1 */
  const getErrorPromptSound = useCallback(async () => {
    const res = await queryPromptSound({ type: 1 });
    if (res.success && res.data) {
      setErrorSound(res.data);
    }
  }, [queryPromptSound]);

  /**获取成功提示音-type=2 */
  const getSuccessPromptSound = useCallback(async () => {
    const res = await queryPromptSound({ type: 2 });
    if (res.success && res.data) {
      setSuccessSound(res.data);
    }
  }, [queryPromptSound]);

  useEffect(() => {
    getErrorPromptSound();
    getSuccessPromptSound();
  }, [getErrorPromptSound, getSuccessPromptSound]);

  const handleRemarkOnBlur = useCallback(
    (value: string) => {
      if (value) {
        omsAfterSaleReturnRegistrationBatchUpdateRemarkMutate({
          idList: [records[0]?.id],
          remark: value,
        }).then(({ code }) => {
          if (code === 200) {
            msgSuccess('保存成功');
            handleQuery();
          }
        });
      }
    },
    [
      handleQuery,
      omsAfterSaleReturnRegistrationBatchUpdateRemarkMutate,
      records,
    ],
  );

  const columns = useMemo(() => {
    return [
      {
        title: '物流公司',

        key: 'logisticsCompany',
        ellipsis: true,
        width: 100,
        render: (text: string, record: any, index: number) => {
          return (
            <Typography.Text>
              {records[index]?.logisticsCompany}
            </Typography.Text>
          );
        },
      },
      {
        title: '物流单号',
        ellipsis: true,
        key: 'logisticsNumber',

        render: (text: string, record: any, index: number) => {
          return (
            <Typography.Text>{records[index]?.logisticsNumber}</Typography.Text>
          );
        },
      },
      {
        title: '备注',

        key: 'remark',
        width: 120,
        render: (text: string, record: any, index: number) => {
          return (
            <Flex>
              <Input
                value={records[index]?.remark || ''}
                onChange={(e) => handleRemarkChange(index, e.target.value)}
                onBlur={(e) => handleRemarkOnBlur(e.target.value)}
              />
            </Flex>
          );
        },
      },
      {
        title: '登记时间',

        key: 'registrationTime',

        render: (text: string, record: any, index: number) => {
          return (
            <Typography.Text>
              {records[index]?.registrationTime}
            </Typography.Text>
          );
        },
      },
      {
        title: '内部售后单号',
        key: 'internalNum',
        width: 150,
        render: (text: string, record: any, index: number) => {
          if (records[index]?.internalNum) {
            return (
              <Typography.Text className="!mb-0 block">
                <OrderDetails
                  text={records[index]?.internalNum}
                  saleOrderId={records[index]?.internalNum}
                  isView
                />
              </Typography.Text>
            );
          }
          return '-';
        },
      },
      {
        title: '操作',
        width: 50,
        render: (_, record, index) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  key: 'delete',
                  label: (
                    <TableDeleteConfirm
                      batchResult={false}
                      onConfirm={() => {
                        return deleteMutate({ ids: records[index]?.id });
                      }}
                      reload={() => {
                        onDeleteRecord(records[index]?.id);
                        handleQuery();
                      }}
                    />
                  ),
                  authId: '150',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ];
  }, [
    deleteMutate,
    handleQuery,
    handleRemarkChange,
    handleRemarkOnBlur,
    onDeleteRecord,
    records,
  ]);

  const [shipmentStatus, setShipmentStatus] = useSetState({
    status: null,
    text: '',
  });

  const handleCheck = useCallback(
    (value?: string) => {
      if (!value) {
        msgWarn('请先录入物流单号');
        handlePaly(errorSound);
        return false;
      }

      if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
        msgWarn('仅允许输入英文、数字、下划线(_)和短横线(-)');
        setShipmentStatus({
          status: false,
          text: '扫描文本中包含特殊字符，请检查后重新扫描',
        });
        handlePaly(errorSound);
        return false;
      }

      return true;
    },
    [errorSound, handlePaly, setShipmentStatus],
  );

  useEffect(() => {
    setShipmentStatus({ status: null, text: '' });
    setOddNumberVal('');
  }, [activeKey, setShipmentStatus]);

  const onOddInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (
        (e.code === 'Enter' || e.code === 'NumpadEnter') &&
        handleCheck(oddNumberVal)
      ) {
        const element = e.target as HTMLInputElement;

        if (element?.value) {
          omsAfterSaleReturnRegistrationAddMutate({
            returnLogisticsNo: oddNumberVal,
            returnLogisticsId: activeKey,
            remark: '',
          }).then((res) => {
            const { data, message } = res;
            if (data) {
              setShipmentStatus({
                status: true,
                text: '退件登记成功',
              });
              handlePaly(successSound);
              const newRecord = {
                id: data.id,
                logisticsCompany: activeName,
                logisticsNumber: data.returnLogisticsNo,
                remark: '',
                registrationTime: data.gmtCreate,
                internalNum: data.afterSaleOrderId || '',
              };
              onAddRecord(newRecord);
              setOddNumberVal('');
              handleQuery();
            } else {
              setShipmentStatus({
                status: false,
                text: message || '',
              });
              handlePaly(errorSound);
            }
          });
        } else {
          msgWarn('请扫描物流单号');
        }
      }
    },
    [
      activeKey,
      activeName,
      errorSound,
      handleCheck,
      handlePaly,
      handleQuery,
      oddNumberVal,
      omsAfterSaleReturnRegistrationAddMutate,
      onAddRecord,
      setShipmentStatus,
      successSound,
    ],
  );

  const onOddInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setOddNumberVal(e.target.value);
    },
    [],
  );

  const { statusText, statusColor } = useMemo(() => {
    let statusText = '';
    let statusColor = 'border-primary-border bg-primary-bg text-primary';

    if (shipmentStatus.status === true) {
      statusText = '退件登记成功';
      statusColor = 'border-success-border bg-success-bg text-success';
    } else if (shipmentStatus.status === false) {
      statusText = shipmentStatus.text;
      statusColor = 'border-error-border-hover bg-error-bg text-red';
    }

    return { statusText, statusColor };
  }, [shipmentStatus]);

  return (
    <div className="w-full px-[12px]">
      <Flex justify="space-between" className="mb-[16px] w-full" align="center">
        <Typography.Text className="text-[16px] font-strong">
          {activeName}
        </Typography.Text>
        <Flex gap={12} align="center">
          <Typography.Text className="text-[16px] font-strong">
            本次登记数量
          </Typography.Text>
          <Typography.Link className="text-[20px]">
            {registrationQuantity}
          </Typography.Link>
        </Flex>
      </Flex>
      <Input
        autoFocus
        style={{ height: 42, fontSize: 24, padding: '0 12px', fontWeight: 500 }}
        autoComplete="off"
        placeholder="扫描或输入物流单号后回车"
        ref={oddNumberInputRef}
        value={oddNumberVal}
        onChange={onOddInputChange}
        onKeyDown={onOddInputKeyDown}
      />
      <Condition visible={!!statusText}>
        <Flex
          justify="center"
          align="center"
          className={`mt-sm h-[60px] border border-dashed text-[20px] font-strong ${statusColor}`}
        >
          {statusText}
        </Flex>
      </Condition>

      <Form form={form} enableUnsavedWarning={false} className="mt-sm">
        <Form.List name="relationList">
          {(fields) => (
            <Table
              className="h-full"
              columnsSetting={false}
              id="goods-package-relation-table_1742971910984"
              resizableHeader
              pagination={false}
              tableLayout="fixed"
              dataSource={fields}
              scroll={{ y: '180px' }}
              columns={columns}
            />
          )}
        </Form.List>
      </Form>

      <audio ref={audioRef} />
    </div>
  );
};
