import { useEffect, useSyncExternalStore } from 'react';
import { sounds } from '../audio/sounds';

export interface Toast { id: number; title: string; body?: string; icon?: string }

let toasts: Toast[] = [];
let nextId = 1;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function notify(title: string, body?: string, icon = '★') {
  const t = { id: nextId++, title, body, icon };
  toasts = [...toasts, t];
  sounds.play('notify');
  emit();
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id);
    emit();
  }, 4200);
}

export function ToastHost() {
  const list = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => toasts);
  useEffect(() => undefined, []);
  return (
    <div className="toast-host">
      {list.map((t) => (
        <div key={t.id} className="toast">
          <div className="toast-icon">{t.icon}</div>
          <div>
            <div className="toast-title">{t.title}</div>
            {t.body && <div className="toast-body">{t.body}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
