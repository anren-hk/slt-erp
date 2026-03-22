import { CardItem } from '../../../cardItem';
import { cutList } from '../../../../data';
import { useImageCropperProvider } from '../../../../imageCropperProvider';

/**裁剪 */
export const ItemCut = () => {
  const { aspectRatio, handleChange } = useImageCropperProvider();

  return (
    <div className="grid grid-cols-3 justify-between gap-[10px]">
      {cutList.map((item) => {
        return (
          <CardItem
            key={item.key}
            isActive={aspectRatio?.key === item.key}
            onSelect={() => {
              handleChange?.('setAspectRatio', item);
            }}
          >
            {item.label}
          </CardItem>
        );
      })}
    </div>
  );
};
