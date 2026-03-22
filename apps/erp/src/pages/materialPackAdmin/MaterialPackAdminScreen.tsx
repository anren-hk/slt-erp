import { TreeMaterialPack } from '@/components/biz';

const MaterialPackAdminScreen = () => {
  return (
    <div className="h-full w-full pt-[8px]">
      <TreeMaterialPack
        isCrossLayerSelectCheckBox={false}
        onSelectCheckboxChange={(selectedKeys) => {
          console.log('selectedKeys', selectedKeys);
        }}
      />
    </div>
  );
};

export default MaterialPackAdminScreen;
