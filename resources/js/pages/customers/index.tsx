import { Head, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Combobox } from '@/components/ui/combobox';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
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

type Customer = {
    id: number;
    customer_code: string | null;
    name: string;
    region_id: number | null;
    region: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    assets_count: number;
};

type CustomerForm = {
    customer_code: string;
    name: string;
    region_id: string;
    phone: string;
    email: string;
    address: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Customers', href: '/customers' },
];

const emptyForm: CustomerForm = {
    customer_code: '',
    name: '',
    region_id: '',
    phone: '',
    email: '',
    address: '',
};

export default function CustomersIndex({
    customers,
    regions,
    canManage,
    flash,
}: {
    customers: Customer[];
    regions: Option[];
    canManage: boolean;
    flash?: { success?: string | null; error?: string | null };
}) {
    const [form, setForm] = useState<CustomerForm>(emptyForm);
    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState<Customer | null>(null);
    const [editForm, setEditForm] = useState<CustomerForm>(emptyForm);
    const [creating, setCreating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const { toast } = useToast();

    useFlashToasts(flash);

    const submitCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.post('/customers', normalizeForm(form), {
            onStart: () => setCreating(true),
            onFinish: () => setCreating(false),
            onSuccess: () => {
                setForm(emptyForm);
                setCreateOpen(false);
            },
            onError: () =>
                toast({
                    variant: 'error',
                    title: 'Unable to create customer',
                    description: 'Check the form and try again.',
                }),
        });
    };

    const openEdit = (customer: Customer) => {
        setEditing(customer);
        setEditForm({
            customer_code: customer.customer_code ?? '',
            name: customer.name,
            region_id: customer.region_id ? String(customer.region_id) : '',
            phone: customer.phone ?? '',
            email: customer.email ?? '',
            address: customer.address ?? '',
        });
    };

    const saveEdit = () => {
        if (!editing) return;
        router.patch(`/customers/${editing.id}`, normalizeForm(editForm), {
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onSuccess: () => setEditing(null),
            onError: () =>
                toast({
                    variant: 'error',
                    title: 'Unable to update customer',
                    description: 'Check the form and try again.',
                }),
        });
    };

    const remove = (customer: Customer) => {
        if (confirm(`Delete customer ${customer.name}?`)) {
            router.delete(`/customers/${customer.id}`, {
                onStart: () => setDeletingId(customer.id),
                onFinish: () => setDeletingId(null),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to delete customer',
                        description: 'Please try again.',
                    }),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customers" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <Heading
                        title="Customers"
                        description="Manage customer accounts. Use Branches for multi-location operations."
                    />
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            onClick={() => router.get('/customer-branches')}
                        >
                            Manage branches
                        </Button>
                        {canManage && (
                            <Dialog
                                open={createOpen}
                                onOpenChange={setCreateOpen}
                            >
                                <DialogTrigger asChild>
                                    <Button>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Create customer
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-h-[85vh] overflow-y-auto">
                                    <DialogHeader>
                                        <DialogTitle>
                                            Create customer
                                        </DialogTitle>
                                        <DialogDescription>
                                            Add a new customer to your system.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form onSubmit={submitCreate}>
                                        <div className="grid gap-4 py-4">
                                            <Field label="Customer code">
                                                <Input
                                                    value={form.customer_code}
                                                    onChange={(event) =>
                                                        setForm({
                                                            ...form,
                                                            customer_code:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                    placeholder="Optional code"
                                                />
                                            </Field>
                                            <Field label="Name">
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
                                                    placeholder="Customer name"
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
                                                    options={regions.map(
                                                        (region) => ({
                                                            value: String(
                                                                region.id,
                                                            ),
                                                            label: region.name,
                                                        }),
                                                    )}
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
                                                    placeholder="Phone number"
                                                />
                                            </Field>
                                            <Field label="Email">
                                                <Input
                                                    type="email"
                                                    value={form.email}
                                                    onChange={(event) =>
                                                        setForm({
                                                            ...form,
                                                            email: event.target
                                                                .value,
                                                        })
                                                    }
                                                    placeholder="email@example.com"
                                                />
                                            </Field>
                                            <Field label="Address">
                                                <textarea
                                                    className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                                    value={form.address}
                                                    onChange={(event) =>
                                                        setForm({
                                                            ...form,
                                                            address:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                    placeholder="Full address"
                                                />
                                            </Field>
                                        </div>
                                        <DialogFooter>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    setCreateOpen(false)
                                                }
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                type="submit"
                                                disabled={creating}
                                            >
                                                {creating && (
                                                    <Spinner className="mr-2" />
                                                )}
                                                Create customer
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Customers ({customers.length})</CardTitle>
                        <CardDescription>
                            Manage all your customers and their information.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Region</TableHead>
                                        <TableHead>Contact</TableHead>
                                        <TableHead className="text-center">
                                            Assets
                                        </TableHead>
                                        {canManage && (
                                            <TableHead className="text-right">
                                                Actions
                                            </TableHead>
                                        )}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {customers.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={canManage ? 6 : 5}
                                                className="h-24 text-center text-muted-foreground"
                                            >
                                                No customers found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        customers.map((customer) => (
                                            <TableRow key={customer.id}>
                                                <TableCell className="font-medium">
                                                    {customer.name}
                                                    {customer.address && (
                                                        <div className="mt-1 text-xs text-muted-foreground">
                                                            {customer.address}
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {customer.customer_code ?? (
                                                        <span className="text-muted-foreground">
                                                            -
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {customer.region ?? (
                                                        <span className="text-muted-foreground">
                                                            No region
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {customer.phone && (
                                                        <div className="text-sm">
                                                            {customer.phone}
                                                        </div>
                                                    )}
                                                    {customer.email && (
                                                        <div className="text-sm text-muted-foreground">
                                                            {customer.email}
                                                        </div>
                                                    )}
                                                    {!customer.phone &&
                                                        !customer.email && (
                                                            <span className="text-muted-foreground">
                                                                -
                                                            </span>
                                                        )}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {customer.assets_count}
                                                </TableCell>
                                                {canManage && (
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    openEdit(
                                                                        customer,
                                                                    )
                                                                }
                                                            >
                                                                Edit
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                disabled={
                                                                    deletingId ===
                                                                    customer.id
                                                                }
                                                                onClick={() =>
                                                                    remove(
                                                                        customer,
                                                                    )
                                                                }
                                                            >
                                                                {deletingId ===
                                                                    customer.id && (
                                                                    <Spinner className="mr-2" />
                                                                )}
                                                                Delete
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                )}
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Edit Dialog */}
            <Dialog
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit customer</DialogTitle>
                        <DialogDescription>
                            Update customer details.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <Field label="Customer code">
                            <Input
                                value={editForm.customer_code}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        customer_code: event.target.value,
                                    })
                                }
                            />
                        </Field>
                        <Field label="Name">
                            <Input
                                value={editForm.name}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        name: event.target.value,
                                    })
                                }
                                required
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
                                options={regions.map((region) => ({
                                    value: String(region.id),
                                    label: region.name,
                                }))}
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
                                type="email"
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
                            <textarea
                                className="flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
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
                            Save changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function normalizeForm(form: CustomerForm) {
    return {
        customer_code: form.customer_code || null,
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
        <div className={`grid gap-2 ${className ?? ''}`.trim()}>
            <Label>{label}</Label>
            {children}
        </div>
    );
}
