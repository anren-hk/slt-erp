import { Slider } from 'antd';
import { CardItem } from '../../../cardItem';
import { rotateReverse } from '../../../../data';
import { useImageCropperProvider } from '../../../../imageCropperProvider';

/**旋转、翻转 */
export const ItemRotate = () => {
  const { rotate, onRotateValueChange, handleChange } =
    useImageCropperProvider();

  return (
    <>
      <div className="flex flex-wrap justify-between">
        {rotateReverse.map((item) => {
          return (
            <CardItem
              key={item.value}
              extraClassName="!w-[46px] !h-[32px]"
              onSelect={() => handleChange?.(item.type, item)}
            >
              <div
                title={item.tips}
                className="flex items-center justify-center"
              >
                {item.label}
              </div>
            </CardItem>
          );
        })}
      </div>
      <div className="flex justify-between pt-xs text-sm">
        <span>校正</span>
        <span>{rotate}</span>
      </div>
      <Slider
        min={-45}
        max={45}
        value={rotate}
        onChange={onRotateValueChange}
        onAfterChange={(value) => handleChange?.('rotateTo', { value })}
      />
    </>
  );
};
