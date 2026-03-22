import { type MenuProps, useAuthCheck } from '@slt/base-ui';
import { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * 带有权限标识的菜单项类型
 * show: 是否显示
 */
type AuthMenuItem = NonNullable<MenuProps['items']>[number] & {
  authId?: string;
  label: string;
  key: string;
  disabled?: boolean;
  show?: boolean;
  onClick?: (info: any) => void;
};

export interface UseRowContextMenuProps<T> {
  rowContextMenu?: (record: T) => MenuProps['items'];
}

/**
 * 私有组件，负责具体的菜单渲染，避免 Hook 使用组件因菜单状态频繁重绘
 */
const ContextMenuPortal = ({
  visible,
  pos,
  authItems,
  onClose,
}: {
  visible: boolean;
  pos: { x: number; y: number };
  authItems: AuthMenuItem[];
  onClose: () => void;
}) => {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!visible) {
      return;
    }

    const onMouseDown = (ev: MouseEvent) => {
      const target = ev.target as Node | null;
      if (menuRef.current && target && !menuRef.current.contains(target)) {
        onClose();
      }
    };

    const handleClose = () => onClose();

    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);
    window.addEventListener('contextmenu', handleClose, true);

    return () => {
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
      window.removeEventListener('contextmenu', handleClose, true);
    };
  }, [visible, onClose]);

  if (!visible || authItems.length === 0) {
    return null;
  }

  return createPortal(
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: pos.x,
        top: pos.y,
        zIndex: 5000,
        minWidth: 160,
        background: '#fff',
        border: '1px solid #e5e7eb',
        boxShadow: '0 6px 16px rgba(0,0,0,0.08)',
        borderRadius: 6,
        padding: 4,
        userSelect: 'none',
      }}
    >
      {authItems.map((item) => {
        const { disabled, label, key, onClick } = item;
        return (
          <div
            key={key}
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation();
              if (disabled) {
                return;
              }

              onClick?.({ key, domEvent: e });
              onClose();
            }}
            style={{
              fontSize: 13,
              lineHeight: '32px',
              padding: '0 12px',
              color: disabled ? '#9ca3af' : '#111827',
              cursor: disabled ? 'not-allowed' : 'pointer',
              borderRadius: 4,
              transition: 'background-color 0.1s',
            }}
            onMouseEnter={(e) => {
              if (disabled) {
                return;
              }

              e.currentTarget.style.backgroundColor = '#f3f4f6';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            {label}
          </div>
        );
      })}
    </div>,
    document.body,
  );
};

/**
 * 表格行右键菜单 Hook
 */
export const useRowContextMenu = <T,>(props: UseRowContextMenuProps<T>) => {
  const { rowContextMenu } = props;
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [record, setRecord] = useState<T | null>(null);

  //稳定引用，ref 代理权限检查，避免 deps 变化
  const { checkAuth } = useAuthCheck();
  const checkAuthRef = useRef(checkAuth);
  checkAuthRef.current = checkAuth;

  // 使用 ref 代理菜单生成函数，保证 onContextMenu 身份稳定
  const rowContextMenuRef = useRef(rowContextMenu);
  rowContextMenuRef.current = rowContextMenu;

  const filterAuthItems = useCallback(
    (items: MenuProps['items']): AuthMenuItem[] => {
      if (!items) {
        return [];
      }
      return (items as any[]).filter((item) => {
        if (!item) {
          return false;
        }
        if (item.show === false) {
          return false;
        }
        if (item.authId) {
          return checkAuthRef.current(item.authId);
        }
        return true;
      });
    },
    [],
  );

  const onContextMenu = useCallback(
    (e: React.MouseEvent, rec: T) => {
      if (!rowContextMenuRef.current) {
        return;
      }

      const items = rowContextMenuRef.current(rec);
      const authItems = filterAuthItems(items);

      if (!authItems || authItems.length === 0) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      // 菜单位置预计算优化同步，避免闪烁,这里本质用的跟之前tab那里一样的 后面把这个弄到tab那里给全局tab替换掉
      const width = 180;
      const itemHeight = 32;
      const padding = 8;
      const height = Math.max(authItems.length * itemHeight + padding, 40);
      let x = e.clientX;
      let y = e.clientY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (x + width > vw) {
        x = Math.max(vw - width - 8, 8);
      }
      if (y + height > vh) {
        y = Math.max(vh - height - 8, 8);
      }

      setRecord(rec);
      setPos({ x, y });
      setVisible(true);
    },
    [filterAuthItems],
  );

  const handleClose = useCallback(() => setVisible(false), []);

  const authItems = useMemo(() => {
    if (!visible || !record || !rowContextMenuRef.current) {
      return [];
    }

    const items = rowContextMenuRef.current(record);
    return filterAuthItems(items);
  }, [visible, record, filterAuthItems]);

  const ContextMenuDom = useMemo(
    () => (
      <ContextMenuPortal
        visible={visible}
        pos={pos}
        authItems={authItems}
        onClose={handleClose}
      />
    ),
    [visible, pos, authItems, handleClose],
  );

  return {
    onContextMenu,
    ContextMenuDom,
    visible,
    setVisible,
    currentRecord: record,
  };
};
