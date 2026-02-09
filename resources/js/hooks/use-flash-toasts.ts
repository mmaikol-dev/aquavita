import { useEffect } from 'react';
import { useToast } from '@/components/ui/toast';

type Flash = {
    success?: string | null;
    error?: string | null;
};

export function useFlashToasts(flash?: Flash) {
    const { toast } = useToast();

    useEffect(() => {
        if (flash?.success) {
            toast({ variant: 'success', title: flash.success });
        }
    }, [flash?.success, toast]);

    useEffect(() => {
        if (flash?.error) {
            toast({ variant: 'error', title: flash.error });
        }
    }, [flash?.error, toast]);
}
