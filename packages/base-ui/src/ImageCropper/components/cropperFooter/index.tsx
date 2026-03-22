import { useCallback, useMemo, useState } from 'react';
import { Popover, Tooltip } from 'antd';
import {
  HistoryOutlined,
  MinusOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { convertNumberToPercent } from '@slt/base-utils';
import clsx from 'clsx';
import { scalerRatioList } from '../../data';
import { useImageCropperProvider } from '../../imageCropperProvider';
import styles from '../../style.module.less';

export const CropperFooter = () => {
  const { containerRatio, cropSizeInfo, onResetCropper, handleScaleCanvas } =
    useImageCropperProvider();
  const [open, setOpen] = useState(false);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
  };

  const computeValue = useCallback((num = 0) => {
    return num?.toFixed() + 'px';
  }, []);

  const popoverContent = useMemo(() => {
    return (
      <div>
        {scalerRatioList.map((item) => {
          const isActive = containerRatio === item.value;
          return (
            <div
              onClick={() => {
                handleScaleCanvas?.('custom', item.value);
                handleOpenChange(false);
              }}
              className={clsx(
                'h-[32px] w-[80px] cursor-pointer rounded-[4px] px-sm leading-[32px] hover:bg-[#f5f5f5]',
                { 'bg-[#f5f5f5]': isActive },
              )}
              key={item.value}
            >
              {item.label}
            </div>
          );
        })}
      </div>
    );
  }, [containerRatio, handleScaleCanvas]);

  const { width, height } = cropSizeInfo ?? {};

  return (
    <div className="flex h-[60px] w-full items-center justify-between bg-[#f5f5f5] px-xs">
      <div>
        <Tooltip placement="top" title="重置">
          <HistoryOutlined
            className="cursor-pointer text-[20px] text-text-secondary hover:text-blue-6"
            onClick={onResetCropper}
          />
        </Tooltip>
      </div>
      <div className="flex h-[40px] items-center rounded-[20px] bg-white px-sm leading-[40px] text-text-secondary">
        <div className="mr-md">
          {computeValue(width)} × {computeValue(height)}
        </div>
        <Tooltip placement="top" title="缩小画布">
          <MinusOutlined
            onClick={() => handleScaleCanvas?.('decrease')}
            className="hover:text-blue-6"
          />
        </Tooltip>
        <Popover
          content={popoverContent}
          title={null}
          trigger="click"
          open={open}
          onOpenChange={handleOpenChange}
          overlayClassName={styles.custom_popover}
        >
          <div className="mx-sm cursor-pointer hover:text-blue-6">
            {convertNumberToPercent(containerRatio)}
          </div>
        </Popover>
        <Tooltip placement="top" title="放大画布">
          <PlusOutlined
            onClick={() => handleScaleCanvas?.('increase')}
            className="hover:text-blue-6"
          />
        </Tooltip>
      </div>
    </div>
  );
};
