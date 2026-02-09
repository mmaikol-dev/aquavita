import { Head, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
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
import { Combobox } from '@/components/ui/combobox';
import AppLayout from '@/layouts/app-layout';
import { useFlashToasts } from '@/hooks/use-flash-toasts';
import type { BreadcrumbItem } from '@/types';
import { type FormEvent, type ReactNode, useState } from 'react';
import {
    UserPlus,
    Mail,
    Phone,
    MapPin,
    CheckCircle2,
    XCircle,
    ClipboardList,
    Calendar,
    Pencil,
    Trash2,
} from 'lucide-react';

type Option = { id: number; name: string };

type Technician = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    region_id: number | null;
    region: string | null;
    active: boolean;
    assigned_schedules_count: number;
    maintenance_logs_count: number;
};

type TechnicianForm = {
    name: string;
    email: string;
    password: string;
    phone: string;
    region_id: string;
    active: boolean;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Technicians', href: '/technicians' },
];

const emptyForm: TechnicianForm = {
    name: '',
    email: '',
    password: '',
    phone: '',
    region_id: 'none',
    active: true,
};

export default function TechniciansIndex({
    technicians,
    regions,
    canManage,
    flash,
}: {
    technicians: Technician[];
    regions: Option[];
    canManage: boolean;
    flash?: { success?: string | null; error?: string | null };
}) {
    const [form, setForm] = useState<TechnicianForm>(emptyForm);
    const [editing, setEditing] = useState<Technician | null>(null);
    const [editForm, setEditForm] = useState<TechnicianForm>(emptyForm);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [creating, setCreating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const { toast } = useToast();

    useFlashToasts(flash);

    const submitCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.post('/technicians', normalizeForm(form), {
            onStart: () => setCreating(true),
            onFinish: () => setCreating(false),
            onSuccess: () => {
                setForm(emptyForm);
                setShowCreateModal(false);
            },
            onError: () =>
                toast({
                    variant: 'error',
                    title: 'Unable to create technician',
                    description: 'Check the form and try again.',
                }),
        });
    };

    const openEdit = (technician: Technician) => {
        setEditing(technician);
        setEditForm({
            name: technician.name,
            email: technician.email ?? '',
            password: '',
            phone: technician.phone ?? '',
            region_id: technician.region_id
                ? String(technician.region_id)
                : 'none',
            active: technician.active,
        });
    };

    const saveEdit = () => {
        if (!editing) return;
        router.patch(`/technicians/${editing.id}`, normalizeForm(editForm), {
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onSuccess: () => setEditing(null),
            onError: () =>
                toast({
                    variant: 'error',
                    title: 'Unable to update technician',
                    description: 'Check the form and try again.',
                }),
        });
    };

    const remove = (technician: Technician) => {
        if (
            confirm(`Remove ${technician.name}? This action cannot be undone.`)
        ) {
            router.delete(`/technicians/${technician.id}`, {
                onStart: () => setDeletingId(technician.id),
                onFinish: () => setDeletingId(null),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to delete technician',
                        description: 'Please try again.',
                    }),
            });
        }
    };

    const activeTechnicians = technicians.filter((t) => t.active);
    const inactiveTechnicians = technicians.filter((t) => !t.active);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Technicians" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4 md:p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <Heading
                            title="Technicians"
                            description="Manage technician profiles, assignments, and access control."
                        />
                    </div>
                    {canManage && (
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            className="w-full md:w-auto"
                        >
                            <UserPlus className="mr-2 h-4 w-4" />
                            Add Technician
                        </Button>
                    )}
                </div>

                {/* Stats Overview */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Technicians
                                    </p>
                                    <p className="text-3xl font-bold">
                                        {technicians.length}
                                    </p>
                                </div>
                                <div className="rounded-full bg-blue-100 p-3">
                                    <UserPlus className="h-6 w-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Active
                                    </p>
                                    <p className="text-3xl font-bold">
                                        {activeTechnicians.length}
                                    </p>
                                </div>
                                <div className="rounded-full bg-emerald-100 p-3">
                                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Inactive
                                    </p>
                                    <p className="text-3xl font-bold">
                                        {inactiveTechnicians.length}
                                    </p>
                                </div>
                                <div className="rounded-full bg-slate-100 p-3">
                                    <XCircle className="h-6 w-6 text-slate-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Technicians Table */}
                <div className="rounded-lg border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Technician</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Region</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Schedules</TableHead>
                                <TableHead>Logs</TableHead>
                                {canManage && (
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                )}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {technicians.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={canManage ? 7 : 6}
                                        className="h-32 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center py-8">
                                            <div className="mb-4 rounded-full bg-slate-100 p-4">
                                                <UserPlus className="h-8 w-8 text-slate-400" />
                                            </div>
                                            <h3 className="mb-2 text-lg font-semibold">
                                                No technicians yet
                                            </h3>
                                            <p className="mb-4 text-sm text-muted-foreground">
                                                Get started by adding your first
                                                technician.
                                            </p>
                                            {canManage && (
                                                <Button
                                                    onClick={() =>
                                                        setShowCreateModal(true)
                                                    }
                                                >
                                                    <UserPlus className="mr-2 h-4 w-4" />
                                                    Add Technician
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                technicians.map((technician) => (
                                    <TableRow
                                        key={technician.id}
                                        className="hover:bg-muted/50"
                                    >
                                        <TableCell>
                                            <div className="font-medium">
                                                {technician.name}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                {technician.email && (
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <Mail className="h-3.5 w-3.5" />
                                                        <span>
                                                            {technician.email}
                                                        </span>
                                                    </div>
                                                )}
                                                {technician.phone && (
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <Phone className="h-3.5 w-3.5" />
                                                        <span>
                                                            {technician.phone}
                                                        </span>
                                                    </div>
                                                )}
                                                {!technician.email &&
                                                    !technician.phone && (
                                                        <span className="text-sm text-muted-foreground">
                                                            —
                                                        </span>
                                                    )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {technician.region ? (
                                                <div className="flex items-center gap-2 text-sm">
                                                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                                    {technician.region}
                                                </div>
                                            ) : (
                                                <span className="text-sm text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    technician.active
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                                className={
                                                    technician.active
                                                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                                                        : ''
                                                }
                                            >
                                                {technician.active ? (
                                                    <>
                                                        <CheckCircle2 className="mr-1 h-3 w-3" />
                                                        Active
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle className="mr-1 h-3 w-3" />
                                                        Inactive
                                                    </>
                                                )}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                                                <span className="text-sm font-medium">
                                                    {
                                                        technician.assigned_schedules_count
                                                    }
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                <ClipboardList className="h-3.5 w-3.5 text-purple-600" />
                                                <span className="text-sm font-medium">
                                                    {
                                                        technician.maintenance_logs_count
                                                    }
                                                </span>
                                            </div>
                                        </TableCell>
                                        {canManage && (
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            openEdit(technician)
                                                        }
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        disabled={
                                                            deletingId ===
                                                            technician.id
                                                        }
                                                        onClick={() =>
                                                            remove(technician)
                                                        }
                                                    >
                                                        {deletingId ===
                                                            technician.id ? (
                                                            <Spinner className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        )}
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
            </div>

            {/* Create Modal */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <UserPlus className="h-5 w-5" />
                            Create New Technician
                        </DialogTitle>
                        <DialogDescription>
                            Add a new technician with login credentials and
                            profile information.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitCreate}>
                        <div className="grid gap-4 py-4 md:grid-cols-2">
                            <Field label="Full Name" required>
                                <Input
                                    value={form.name}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            name: event.target.value,
                                        })
                                    }
                                    placeholder="John Doe"
                                    required
                                />
                            </Field>
                            <Field label="Email Address" required>
                                <Input
                                    type="email"
                                    value={form.email}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            email: event.target.value,
                                        })
                                    }
                                    placeholder="john@example.com"
                                    required
                                />
                            </Field>
                            <Field label="Password" required>
                                <Input
                                    type="password"
                                    value={form.password}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            password: event.target.value,
                                        })
                                    }
                                    placeholder="••••••••"
                                    required
                                />
                            </Field>
                            <Field label="Phone Number">
                                <Input
                                    value={form.phone}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            phone: event.target.value,
                                        })
                                    }
                                    placeholder="+1 (555) 000-0000"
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
                                        { value: 'none', label: 'No Region' },
                                        ...regions.map((region) => ({
                                            value: String(region.id),
                                            label: region.name,
                                        })),
                                    ]}
                                    placeholder="Select region"
                                    searchPlaceholder="Search regions..."
                                />
                            </Field>
                            <Field label="Status">
                                <Combobox
                                    value={form.active ? '1' : '0'}
                                    onValueChange={(value) =>
                                        setForm({
                                            ...form,
                                            active: value === '1',
                                        })
                                    }
                                    options={[
                                        { value: '1', label: 'Active' },
                                        { value: '0', label: 'Inactive' },
                                    ]}
                                    placeholder="Select status"
                                />
                            </Field>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowCreateModal(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={creating}>
                                {creating ? (
                                    <Spinner className="mr-2" />
                                ) : (
                                    <UserPlus className="mr-2 h-4 w-4" />
                                )}
                                Create Technician
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Pencil className="h-5 w-5" />
                            Edit Technician
                        </DialogTitle>
                        <DialogDescription>
                            Update technician information. Leave password blank
                            to keep current password.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4 md:grid-cols-2">
                        <Field label="Full Name" required>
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
                        <Field label="Email Address" required>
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
                        <Field label="Password">
                            <Input
                                type="password"
                                value={editForm.password}
                                onChange={(event) =>
                                    setEditForm({
                                        ...editForm,
                                        password: event.target.value,
                                    })
                                }
                                placeholder="Leave blank to keep current"
                            />
                        </Field>
                        <Field label="Phone Number">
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
                                    { value: 'none', label: 'No Region' },
                                    ...regions.map((region) => ({
                                        value: String(region.id),
                                        label: region.name,
                                    })),
                                ]}
                                placeholder="Select region"
                                searchPlaceholder="Search regions..."
                            />
                        </Field>
                        <Field label="Status">
                            <Combobox
                                value={editForm.active ? '1' : '0'}
                                onValueChange={(value) =>
                                    setEditForm({
                                        ...editForm,
                                        active: value === '1',
                                    })
                                }
                                options={[
                                    { value: '1', label: 'Active' },
                                    { value: '0', label: 'Inactive' },
                                ]}
                                placeholder="Select status"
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
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function normalizeForm(form: TechnicianForm) {
    return {
        name: form.name,
        email: form.email,
        password: form.password || null,
        phone: form.phone || null,
        region_id:
            form.region_id && form.region_id !== 'none'
                ? Number(form.region_id)
                : null,
        active: form.active,
    };
}

function Field({
    label,
    children,
    required,
}: {
    label: string;
    children: ReactNode;
    required?: boolean;
}) {
    return (
        <div className="grid gap-2">
            <Label>
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </Label>
            {children}
        </div>
    );
}
