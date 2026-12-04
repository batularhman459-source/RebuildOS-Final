import { Reorder, useDragControls } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './Reorderable.module.css';

/**
 * A list you can reorder by holding the grip and dragging (the rest of the row still
 * scrolls, swipes and taps as usual). Saves when the item is let go.
 */
export function Reorderable<T extends { id: string }>({
  items,
  onReorder,
  render,
  as = 'ul',
  className,
  label,
}: {
  items: T[];
  onReorder: (ids: string[]) => void | Promise<void>;
  render: (item: T, handle: ReactNode) => ReactNode;
  as?: 'ul' | 'div';
  className?: string;
  /** Names the grip for screen readers, e.g. (title) => `Move ${title}`. */
  label: (item: T) => string;
}) {
  const [order, setOrderState] = useState(items.map((i) => i.id));
  // The latest order, for saving when the finger lifts (state may not have re-rendered yet).
  const latest = useRef(order);
  const setOrder = (ids: string[]) => {
    latest.current = ids;
    setOrderState(ids);
  };
  const key = items.map((i) => i.id).join(',');
  // Follow the data whenever it changes (a new task, a deleted goal…).
  useEffect(() => setOrder(items.map((i) => i.id)), [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const byId = new Map(items.map((i) => [i.id, i]));
  const ordered = order.map((id) => byId.get(id)).filter((i): i is T => !!i);

  return (
    <Reorder.Group as={as} axis="y" values={order} onReorder={setOrder} className={`${styles.group} ${className ?? ''}`}>
      {ordered.map((item) => (
        <Item key={item.id} id={item.id} as={as === 'ul' ? 'li' : 'div'} onDrop={() => void onReorder(latest.current)} label={label(item)}>
          {(handle) => render(item, handle)}
        </Item>
      ))}
    </Reorder.Group>
  );
}

function Item({ id, as, onDrop, label, children }: { id: string; as: 'li' | 'div'; onDrop: () => void; label: string; children: (handle: ReactNode) => ReactNode }) {
  const controls = useDragControls();
  const handle = (
    <button
      type="button"
      className={styles.grip}
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        controls.start(e);
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="9" cy="6" r="1.6" />
        <circle cx="15" cy="6" r="1.6" />
        <circle cx="9" cy="12" r="1.6" />
        <circle cx="15" cy="12" r="1.6" />
        <circle cx="9" cy="18" r="1.6" />
        <circle cx="15" cy="18" r="1.6" />
      </svg>
    </button>
  );
  return (
    <Reorder.Item
      as={as}
      value={id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      className={styles.item}
      whileDrag={{ scale: 1.02, boxShadow: '0 12px 32px rgba(0,0,0,0.45)', zIndex: 5 }}
    >
      {children(handle)}
    </Reorder.Item>
  );
}
