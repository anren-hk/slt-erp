import { ShopSelect } from '@/components/biz';
import {
  Alert,
  ApiSelect,
  Button,
  Collection,
  Form,
  Input,
  Modal,
  useBasicValueTypeMap,
} from '@slt/base-ui';
import {
  basicQueryShopList,
  stockPlatformBillCategoryQuery,
} from '@slt/services';
import {
  useRearrangeBillsModal,
  type RearrangeBillsModalProps,
} from './useRearrangeBillsModal';
import { PlatformTypeEnum } from '@slt/utils';
import { useMemo } from 'react';
import { authIdsMap } from '@/constants/authIds';

/** 重新整理账单 */
export const RearrangeBillsModal = (props: RearrangeBillsModalProps) => {
  const {
    form,
    modalRef,
    confirmLoading,
    selectedPlatformParams,
    handleFinish,
    handleInit,
  } = useRearrangeBillsModal(props);
  const basicValueTypeMap = useBasicValueTypeMap();

  const shopSelectPlatformTypes = useMemo(() => {
    const type = selectedPlatformParams?.platformType as PlatformTypeEnum;
    if (!type) {
      return [];
    }
    if (type === PlatformTypeEnum.淘宝) {
      // 淘系账单查询店铺时，需查询淘宝、天猫、淘工厂三个平台的店铺
      return [
        PlatformTypeEnum.淘宝,
        PlatformTypeEnum.天猫,
        PlatformTypeEnum.淘工厂,
      ];
    } else {
      return [type];
    }
  }, [selectedPlatformParams?.platformType]);

  return (
    <Modal
      ref={modalRef}
      type="edit"
      title="重新整理账单"
      trigger={
        <Button
          authId={authIdsMap.billsProcessingRules.rearrange}
          onClick={handleInit}
        >
          重新整理账单
        </Button>
      }
      okText="开始整理"
      confirmLoading={confirmLoading}
      onOk={() => form.submit()}
    >
      <Alert
        type="info"
        message="选择后，系统会按选择的时间/店铺/账单项目，根据最新账单匹配规则重新整理账单，归集平台原始账单所属的账单项目"
      />
      <Form
        form={form}
        enableUnsavedWarning={false}
        mbSize="small"
        className="mt-base"
        labelCol={{ span: 6 }}
        onFinish={handleFinish}
      >
        <Form.Item name="platformName" label="所属平台">
          <Input placeholder="" disabled />
        </Form.Item>
        <Collection
          nameOptions={[
            {
              type: 'rangePicker',
              formItemProps: {
                label: '到账时间',
                name: 'arrivalTime',
                rules: [{ required: true, message: '请选择到账时间' }],
              },
              fieldProps: {
                placeholder: '请选择',
                allowClear: false,
                fieldNames: {
                  start: 'startTime',
                  end: 'endTime',
                },
                startFormat: 'YYYY-MM-DD 00:00:00',
                endFormat: 'YYYY-MM-DD 23:59:59',
              },
            },
            {
              type: 'rangePicker',
              formItemProps: {
                label: '拉取/导入时间',
                name: 'importTime',
                rules: [{ required: true, message: '请选择拉取/导入时间' }],
              },
              fieldProps: {
                placeholder: '请选择',
                allowClear: false,
                fieldNames: {
                  start: 'startTime',
                  end: 'endTime',
                },
                startFormat: 'YYYY-MM-DD 00:00:00',
                endFormat: 'YYYY-MM-DD 23:59:59',
              },
            },
          ]}
          basicValueTypeMap={basicValueTypeMap}
        />
        <Form.Item name="shopIdList" label="店铺">
          <ShopSelect
            placeholder="请选择"
            mode="multiple"
            maxTagCount="responsive"
            labelInValue={false}
            params={{
              platformTypes: shopSelectPlatformTypes,
            }}
            request={basicQueryShopList}
            fieldNames={{
              label: 'shopName',
              value: 'id',
              searchKey: 'shopName',
            }}
          />
        </Form.Item>
        <Form.Item name="categoryIdList" label="账单项目">
          <ApiSelect
            placeholder="请选择"
            mode="multiple"
            maxTagCount="responsive"
            labelInValue={false}
            searchKey="categoryName"
            fieldNames={{
              label: 'categoryName',
              value: 'id',
            }}
            params={{
              platformBillType: selectedPlatformParams?.type,
              platformBillSubType: selectedPlatformParams?.subType,
              platformType: selectedPlatformParams?.platformType,
              queryForSelect: true, // 展示[未处理]选项
            }}
            request={stockPlatformBillCategoryQuery}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
