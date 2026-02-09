import { Head, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Combobox } from '@/components/ui/combobox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useToast } from '@/components/ui/toast';
import AppLayout from '@/layouts/app-layout';
import { useFlashToasts } from '@/hooks/use-flash-toasts';
import type { BreadcrumbItem } from '@/types';
import { type FormEvent, type ReactNode, useState } from 'react';
import { Plus } from 'lucide-react';

type Option = { id: number; name: string };

type Branch = {
    id: number;
    customer_id: number;
    customer: string | null;
    name: string;
    region_id: number | null;
    region: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    assets_count: number;
};

type BranchForm = {
    customer_id: string;
    name: string;
    region_id: string;
    phone: string;
    email: string;
    address: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Branches', href: '/customer-branches' },
];

const emptyForm: BranchForm = {
    customer_id: '',
    name: '',
    region_id: '',
    phone: '',
    email: '',
    address: '',
};

export default function CustomerBranchesIndex({
    branches,
    customers,
    regions,
    canManage,
    flash,
}: {
    branches: Branch[];
    customers: Option[];
    regions: Option[];
    canManage: boolean;
    flash?: { success?: string | null; error?: string | null };
}) {
    const [form, setForm] = useState<BranchForm>(emptyForm);
    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState<Branch | null>(null);
    const [editForm, setEditForm] = useState<BranchForm>(emptyForm);
    const [creating, setCreating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const { toast } = useToast();

    useFlashToasts(flash);

    const submitCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.post('/customer-branches', normalizeForm(form), {
            onStart: () => setCreating(true),
            onFinish: () => setCreating(false),
            onSuccess: () => {
                setForm(emptyForm);
                setCreateOpen(false);
            },
            onError: () =>
                toast({
                    variant: 'error',
                    title: 'Unable to create branch',
                    description: 'Check the form and try again.',
                }),
        });
    };

    const openEdit = (branch: Branch) => {
        setEditing(branch);
        setEditForm({
            customer_id: String(branch.customer_id),
            name: branch.name,
            region_id: branch.region_id ? String(branch.region_id) : '',
            phone: branch.phone ?? '',
            email: branch.email ?? '',
            address: branch.address ?? '',
        });
    };

    const saveEdit = () => {
        if (!editing) return;
        router.patch(
            `/customer-branches/${editing.id}`,
            normalizeForm(editForm),
            {
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onSuccess: () => setEditing(null),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to update branch',
                        description: 'Check the form and try again.',
                    }),
            },
        );
    };

    const remove = (branch: Branch) => {
        if (confirm(`Delete branch ${branch.name}?`)) {
            router.delete(`/customer-branches/${branch.id}`, {
                onStart: () => setDeletingId(branch.id),
                onFinish: () => setDeletingId(null),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to delete branch',
                        description: 'Please try again.',
                    }),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customer Branches" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <Heading
                        title="Customer branches"
                        description="Support multiple branches per customer across regions."
                    />
                    {canManage && (
                        <Dialog
                            open={createOpen}
                            onOpenChange={setCreateOpen}
                        >
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create branch
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-h-[85vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>Create branch</DialogTitle>
                                    <DialogDescription>
                                        Add a new branch for an existing
                                        customer.
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={submitCreate}>
                                    <div className="grid gap-4 py-4">
                                        <Field label="Customer">
                                            <Combobox
                                                value={form.customer_id}
                                                onValueChange={(value) =>
                                                    setForm({
                                                        ...form,
                                                        customer_id: value,
                                                    })
                                                }
                                                options={customers.map(
                                                    (customer) => ({
                                                        value: String(
                                                            customer.id,
                                                        ),
                                                        label: customer.name,
                                                    }),
                                                )}
                                                placeholder="Select customer"
                                                searchPlaceholder="Search customers..."
                                            />
                                        </Field>
                                        <Field label="Branch name">
                                            <Input
                                                value={form.name}
                                                onChange={(event) =>
                                                    setForm({
                                                        ...form,
                                                        name: event.target
                                                            .value,
                                                    })
                                                }
                                                required
                                                placeholder="Branch name"
                                            />
                                        </Field>
                                        <Field label="Region">
                                            <Combobox
                                                value={form.region_id}
                                                onValueChange={(value) =>
                                                    setForm({
                                                        ...form,
                                                        region_id: value,
                                                    })
                                                }
                                                options={[
                                                    {
                                                        value: '',
                                                        label: 'None',
                                                    },
                                                    ...regions.map((region) => ({
                                                        value: String(
                                                            region.id,
                                                        ),
                                                        label: region.name,
                                                    })),
                                                ]}
                                                placeholder="Select region"
                                                searchPlaceholder="Search regions..."
                                            />
                                        </Field>
                                        <Field label="Phone">
                                            <Input
                                                value={form.phone}
                                                onChange={(event) =>
                                                    setForm({
                                                        ...form,
                                                        phone: event.target
                                                            .value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field label="Email">
                                            <Input
                                                value={form.email}
                                                onChange={(event) =>
                                                    setForm({
                                                        ...form,
                                                        email: event.target
                                                            .value,
                                                    })
                                                }
                                            />
                                        </Field>
                                        <Field label="Address">
                                            <Input
                                                value={form.address}
                                                onChange={(event) =>
                                                    setForm({
                                                        ...form,
                                                        address: event.target
                                                            .value,
                                                    })
                                                }
                                            />
                                        </Field>
                                    </div>
                                    <DialogFooter>
                                        <Button
                                            variant="outline"
                                            type="button"
                                            onClick={() =>
                                                setCreateOpen(false)
                                            }
                                        >
                                            Cancel
                                        </Button>
                                        <Button type="submit" disabled={creating}>
                                            {creating && (
                                                <Spinner className="mr-2" />
                                            )}
                                            Create branch
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Branches ({branches.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {branches.map((branch) => (
                            <div
                                key={branch.id}
                                className="flex flex-col gap-2 rounded-lg border p-3 md:flex-row md:items-center md:justify-between"
                            >
                                <div>
                                    <p className="font-medium">
                                        {branch.customer} - {branch.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {branch.region ?? 'No region'} · Assets{' '}
                                        {branch.assets_count}
                                    </p>
                                </div>
                                {canManage && (
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openEdit(branch)}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            disabled={
                                                deletingId === branch.id
                                            }
                                            onClick={() => remove(branch)}
                                        >
                                            {deletingId === branch.id && (
                                                <Spinner className="mr-2" />
                                            )}
                                            Delete
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <Dialog
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit branch</DialogTitle>
                        <DialogDescription>
                            Update branch details.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-3">
                        <Field label="Customer">
                            <Combobox
                                value={editForm.customer_id}
                                onValueChange={(value) =>
                                    setEditForm({
                                        ...editForm,
                                        customer_id: value,
                                    })
                                }
                                options={customers.map((customer) => ({
                                    value: String(customer.id),
                                    label: customer.name,
                                }))}
                                placeholder="Select customer"
                                searchPlaceholder="Search customers..."
                            />
                        </Field>
                        <Field label="Branch name">
                            <Input
                                value={editForm.name}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        name: event.target.value,
                                    })
                                }
                            />
                        </Field>
                        <Field label="Region">
                            <Combobox
                                value={editForm.region_id}
                                onValueChange={(value) =>
                                    setEditForm({
                                        ...editForm,
                                        region_id: value,
                                    })
                                }
                                options={[
                                    { value: '', label: 'None' },
                                    ...regions.map((region) => ({
                                        value: String(region.id),
                                        label: region.name,
                                    })),
                                ]}
                                placeholder="Select region"
                                searchPlaceholder="Search regions..."
                            />
                        </Field>
                        <Field label="Phone">
                            <Input
                                value={editForm.phone}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        phone: event.target.value,
                                    })
                                }
                            />
                        </Field>
                        <Field label="Email">
                            <Input
                                value={editForm.email}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        email: event.target.value,
                                    })
                                }
                            />
                        </Field>
                        <Field label="Address">
                            <Input
                                value={editForm.address}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        address: event.target.value,
                                    })
                                }
                            />
                        </Field>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setEditing(null)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={saveEdit} disabled={saving}>
                            {saving && <Spinner className="mr-2" />}
                            Save
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function normalizeForm(form: BranchForm) {
    return {
        customer_id: Number(form.customer_id),
        name: form.name,
        region_id: form.region_id ? Number(form.region_id) : null,
        phone: form.phone || null,
        email: form.email || null,
        address: form.address || null,
    };
}

function Field({
    label,
    children,
    className,
}: {
    label: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={`grid gap-1 ${className ?? ''}`.trim()}>
            <Label>{label}</Label>
            {children}
        </div>
    );
}
