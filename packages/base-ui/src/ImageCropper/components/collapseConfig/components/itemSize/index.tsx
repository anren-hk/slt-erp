import { Button, InputNumber, Tooltip } from 'antd';
import { LockFilled, UnlockFilled } from '@ant-design/icons';
import { CardItem } from '../../../cardItem';
import { recommendSize } from '../../../../data';
import { useImageCropperProvider } from '../../../../imageCropperProvider';

/**尺寸调整 */
export const ItemSize = () => {
  const {
    showRecommendSize,
    lockRatio,
    cropSizeInfo,
    handleChange,
    onSizeChange,
    onLockRatioChange,
  } = useImageCropperProvider();
  const { width, height } = cropSizeInfo ?? {};

  const renderRecommendSize = () => {
    if (showRecommendSize) {
      return (
        <>
          <div className="pb-xs text-sm">平台最低尺寸</div>
          <div className="grid grid-cols-3 justify-between gap-[10px]">
            {recommendSize.map((item, idx) => {
              return (
                <CardItem
                  key={`${idx}_${item.value}`}
                  onSelect={() => handleChange?.('recommendSize', item)}
                >
                  {item.label}
                </CardItem>
              );
            })}
          </div>
        </>
      );
    }

    return null;
  };

  return (
    <>
      <div>
        <div className="flex items-center justify-between">
          <InputNumber
            precision={0}
            min={1}
            max={9999}
            placeholder="请输入"
            style={{ width: 75 }}
            value={width}
            onChange={(val) => {
              onSizeChange?.('width', val);
            }}
          />
          ×
          <InputNumber
            precision={0}
            min={1}
            max={9999}
            placeholder="请输入"
            style={{ width: 75 }}
            value={height}
            onChange={(val) => {
              onSizeChange?.('height', val);
            }}
          />
          <Tooltip placement="top" title="锁定宽高比">
            <div
              className="h-[32px] w-[32px] cursor-pointer rounded-[4px] text-center leading-[40px] text-text-secondary hover:bg-[#e6f4ff] hover:text-blue-6"
              onClick={() => {
                onLockRatioChange?.(!lockRatio);
              }}
            >
              {lockRatio ? (
                <LockFilled className="text-[20px]" />
              ) : (
                <UnlockFilled className="text-[20px]" />
              )}
            </div>
          </Tooltip>
        </div>
        <Button
          testid="1724228844"
          className="my-xs w-[60px]"
          size="small"
          type="primary"
          onClick={() => {
            handleChange?.('recommendSize', {
              extra: { width, height },
            });
          }}
        >
          确定
        </Button>
      </div>
      {renderRecommendSize()}
    </>
  );
};
