import { Button, CustomCollapse, Flex, Input } from '@slt/base-ui';
import { clsx } from 'clsx';
import { createStyles } from 'antd-style';
import { useWeigh } from './useWeigh';
import { WeighSetting } from './components/weighSetting/WeighSetting';
import { WeighList } from './components/weighList/WeighList';
import { ConfirmWeighModal } from './components/confirmWeighModal/ConfirmWeighModal';

/**称重 */
const Weigh = () => {
  const {
    audioRef,
    form,
    logisticsInputRef,
    weightInputRef,
    logisticsInputVal,
    weightInputVal,
    weighPassList,
    tipsInfo,
    isLoading,
    visible,
    weighDifferentInfo,
    onLogisticsInputChange,
    onWeightInputChange,
    onWeightInputKeyDown,
    onLogisticsInputKeyDown,
    handleCancel,
    handleOk,
    onValuesChange,
    handleClear,
    handleReset,
  } = useWeigh();

  const { styles } = useStyles();

  return (
    <Flex className={clsx('h-full w-full', styles.weigh)}>
      <Flex
        className="mr-xs h-full w-[300px] overflow-auto bg-white p-sm"
        vertical
      >
        <div className="mb-sm font-[600]">包裹重量</div>
        <Input
          autoFocus
          size="large"
          autoComplete="off"
          placeholder="录入包裹重量"
          addonAfter="kg"
          ref={weightInputRef}
          value={weightInputVal}
          onChange={onWeightInputChange}
          onKeyDown={onWeightInputKeyDown}
        />
        <div className="my-sm font-[600]">物流单号</div>
        <Input
          size="large"
          autoComplete="off"
          placeholder="请扫描物流单号"
          ref={logisticsInputRef}
          value={logisticsInputVal}
          onChange={onLogisticsInputChange}
          onKeyDown={onLogisticsInputKeyDown}
        />
        <Flex className="mt-sm" justify="end">
          <Button size="small" onClick={handleReset}>
            重置
          </Button>
        </Flex>
        <div
          className={clsx(
            'mt-sm flex min-h-[60px] items-center justify-center border border-dashed text-xl font-[600]',
            tipsInfo?.theme,
          )}
        >
          {tipsInfo?.text}
        </div>
        <CustomCollapse
          title={<div className="font-[600]">称重设置</div>}
          className="mt-lg"
        >
          <WeighSetting form={form} onValuesChange={onValuesChange} />
        </CustomCollapse>
      </Flex>
      <Flex className="flex-1 bg-white p-sm">
        <WeighList dataSource={weighPassList} onClear={handleClear} />
      </Flex>
      <ConfirmWeighModal
        visible={visible}
        confirmLoading={isLoading}
        weighDifferentInfo={weighDifferentInfo}
        onCancel={handleCancel}
        onOk={handleOk}
      />
      <audio ref={audioRef} />
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => {
  return {
    weigh: css`
      .default {
        color: ${token.colorPrimary};
        background: ${token.colorPrimaryBg};
        border-color: ${token.colorPrimaryBorder};
      }
      .success {
        color: ${token.colorSuccess};
        background: ${token.colorSuccessBg};
        border-color: ${token.colorSuccessBorder};
      }
      .error {
        color: ${token.colorError};
        background: ${token.colorErrorBg};
        border-color: ${token.colorErrorBorder};
      }
    `,
  };
});

export default Weigh;
