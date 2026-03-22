import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';
import type { Form, GetRef } from 'antd';
import { createContext } from 'react';

type FormInstance<T> = GetRef<typeof Form<T>>;

export const EditableContext = createContext<FormInstance<any> | null>(null);

export interface RowContextProps {
  setActivatorNodeRef?: (element: HTMLElement | null) => void;
  listeners?: SyntheticListenerMap;
}

export const RowContext = createContext<RowContextProps>({});
