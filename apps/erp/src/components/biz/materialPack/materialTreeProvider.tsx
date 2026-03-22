import { useTabSearch } from '@/store/system';
import { createContext, useContext, useState } from 'react';

type TreeContextType = {
  selectedKeys: string;
  setSelectedKeys: (keys: string) => void;
  treeData: any[];
  setTreeData: React.Dispatch<React.SetStateAction<any[]>>;
  breadcrumbData: any[];
  setBreadcrumbData: React.Dispatch<React.SetStateAction<any[]>>;
  searchKey: string;
  setSearchKey: React.Dispatch<React.SetStateAction<any>>;
  isSearchMode: boolean;
  setIsSearchMode: React.Dispatch<React.SetStateAction<any>>;
};

const TreeContext = createContext<TreeContextType>({
  selectedKeys: '',
  setSelectedKeys: () => {},
  treeData: [],
  setTreeData: () => {},
  breadcrumbData: [],
  setBreadcrumbData: () => {},
  searchKey: '',
  setSearchKey: () => {},
  isSearchMode: false,
  setIsSearchMode: () => {},
});

export const allFileFolderId = '0';

export const treeDataAtom = [{ title: '全部文件', key: allFileFolderId }];

const BreadcrumbDataAtom = [
  {
    title: '全部文件',
    key: allFileFolderId,
  },
];

export const MaterialTreeProvider = ({ children }) => {
  const { tabSearch } = useTabSearch();
  const [selectedKeys, setSelectedKeys] = useState(
    tabSearch?.dirId || allFileFolderId,
  );
  const [treeData, setTreeData] = useState(treeDataAtom);
  const [breadcrumbData, setBreadcrumbData] = useState(BreadcrumbDataAtom);
  const [searchKey, setSearchKey] = useState('');
  const [isSearchMode, setIsSearchMode] = useState(false);
  return (
    <TreeContext.Provider
      value={{
        selectedKeys,
        setSelectedKeys: (key) => setSelectedKeys(String(key)),
        treeData,
        setTreeData,
        breadcrumbData,
        setBreadcrumbData,
        searchKey,
        setSearchKey,
        isSearchMode,
        setIsSearchMode,
      }}
    >
      {children}
    </TreeContext.Provider>
  );
};

export const useMaterialTreeProvider = () => useContext(TreeContext);
