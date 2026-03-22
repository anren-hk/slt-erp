import { Button, Condition, Flex, Form } from '@slt/base-ui';
import { CalculatePriceInput, OperationLogModal } from '@slt/biz-ui';
import { initialValue } from '../constant';
import { useLevelPrice } from './useLevelPrice';
import { useMemo } from 'react';
import { SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';

export const LevelPrice = () => {
  const { form, levelOptions, priceTypeOptions, calculateOptions, onSave } =
    useLevelPrice();
  const user = useUserInfo();

  const formInitValues = useMemo(
    () =>
      levelOptions.reduce((acc, cur) => {
        const { value } = cur;
        acc[value] = initialValue;
        return acc;
      }, {}),
    [levelOptions],
  );

  return (
    <Flex className="h-full flex-1 bg-white pt-base" vertical>
      <Condition visible={!!levelOptions.length}>
        <div className="h-full overflow-auto pl-sm">
          <Form
            id="levelPrice"
            enableUnsavedWarning={false}
            name="levelPrice"
            form={form}
            labelWidth={70}
            initialValues={formInitValues}
          >
            {levelOptions.map((item) => {
              const { label, value } = item;
              return (
                <Flex key={value}>
                  <span className="pt-[6px]">{label}客户</span>
                  <Form.Item label="分销价=" name={value}>
                    <CalculatePriceInput
                      priceTypeOptions={priceTypeOptions}
                      calculateOptions={calculateOptions}
                      basicPriceSelectProps={{
                        allowClear: true,
                      }}
                    />
                  </Form.Item>
                </Flex>
              );
            })}
          </Form>
          <Flex align="center" gap={16}>
            <span>注：最终价格会自动四舍五入，保留2位小数</span>
            <OperationLogModal
              id={String(user?.tenantId || '')}
              triggerText="查看日志"
              operateModule={routerMap.distributionPrice.name}
              searchSource={SystemLogType.ERP}
              tableId="1742376667"
            />
          </Flex>
        </div>
        <div className="h-[60px] w-full border-t pr-sm text-right leading-[60px]">
          <Button onClick={onSave} type="primary" authId="149">
            保存
          </Button>
        </div>
      </Condition>
    </Flex>
  );
};
