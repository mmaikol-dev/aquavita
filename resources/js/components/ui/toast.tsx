import {
    type ReactNode,
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastVariant = 'success' | 'error' | 'info';

type ToastOptions = {
    title: string;
    description?: string;
    variant?: ToastVariant;
    duration?: number;
};

type Toast = ToastOptions & {
    id: string;
    variant: ToastVariant;
    duration: number;
};

type ToastContextValue = {
    toast: (options: ToastOptions) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION = 4000;

const createToastId = () => {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return crypto.randomUUID();
    }

    return `toast_${Date.now()}_${Math.random().toString(36).slice(2)}`;
};

function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const dismiss = useCallback((id: string) => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
    }, []);

    const toast = useCallback(
        (options: ToastOptions) => {
            const id = createToastId();
            const nextToast: Toast = {
                id,
                title: options.title,
                description: options.description,
                variant: options.variant ?? 'info',
                duration: options.duration ?? DEFAULT_DURATION,
            };

            setToasts((current) => [...current, nextToast]);

            if (nextToast.duration > 0) {
                window.setTimeout(() => dismiss(id), nextToast.duration);
            }
        },
        [dismiss],
    );

    const value = useMemo(() => ({ toast }), [toast]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div
                className="fixed right-4 top-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
                aria-live="polite"
                aria-atomic="true"
            >
                {toasts.map((toastItem) => (
                    <ToastItem
                        key={toastItem.id}
                        toast={toastItem}
                        onDismiss={() => dismiss(toastItem.id)}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function ToastItem({
    toast,
    onDismiss,
}: {
    toast: Toast;
    onDismiss: () => void;
}) {
    const styles = {
        success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
        error: 'border-red-200 bg-red-50 text-red-900',
        info: 'border-slate-200 bg-white text-slate-900',
    };

    const iconStyles = {
        success: 'text-emerald-600',
        error: 'text-red-600',
        info: 'text-slate-600',
    };

    const Icon = toast.variant === 'success'
        ? CheckCircle2
        : toast.variant === 'error'
          ? XCircle
          : Info;

    return (
        <div
            role="status"
            className={cn(
                'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg',
                styles[toast.variant],
            )}
        >
            <Icon className={cn('mt-0.5 h-4 w-4', iconStyles[toast.variant])} />
            <div className="flex-1">
                <p className="font-medium">{toast.title}</p>
                {toast.description ? (
                    <p className="mt-1 text-xs text-slate-600">
                        {toast.description}
                    </p>
                ) : null}
            </div>
            <button
                type="button"
                onClick={onDismiss}
                className="text-slate-500 transition hover:text-slate-700"
                aria-label="Dismiss notification"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    );
}

function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }

    return context;
}

export { ToastProvider, useToast };
