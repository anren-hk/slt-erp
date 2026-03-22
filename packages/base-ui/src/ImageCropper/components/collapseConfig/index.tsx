import { Collapse } from 'antd';
import clsx from 'clsx';
import { ItemCut, ItemSize, ItemRotate, ItemCompress } from './components';
import { CropperPanelType, panelHeader } from '../../data';
import { useImageCropperProvider } from '../../imageCropperProvider';
import styles from '../../style.module.less';

const { Panel } = Collapse;

export const CollapseConfig = () => {
  const { activeKey, onActiveKeyChange } = useImageCropperProvider();

  return (
    <div className="w-[244px] overflow-y-auto border-r border-solid border-[#f0f0f0] p-xs">
      <Collapse
        accordion
        bordered={false}
        ghost
        expandIconPosition="end"
        className={clsx(styles.cropper_collapse, 'h-full w-full')}
        activeKey={activeKey}
        onChange={onActiveKeyChange}
      >
        <Panel
          header={panelHeader[CropperPanelType.Cut]}
          key={CropperPanelType.Cut}
        >
          <ItemCut />
        </Panel>
        <Panel
          header={panelHeader[CropperPanelType.Rotate]}
          key={CropperPanelType.Rotate}
        >
          <ItemRotate />
        </Panel>
        <Panel
          header={panelHeader[CropperPanelType.Size]}
          key={CropperPanelType.Size}
        >
          <ItemSize />
        </Panel>
        <Panel
          header={panelHeader[CropperPanelType.Format]}
          key={CropperPanelType.Format}
          forceRender
        >
          <ItemCompress />
        </Panel>
      </Collapse>
    </div>
  );
};
