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
    Package,
    Building2,
    MapPin,
    User,
    Hash,
    Grid3x3,
    CheckCircle2,
    XCircle,
    Pencil,
    Trash2,
    PackagePlus,
} from 'lucide-react';

type Option = { id: number; name: string };
type BranchOption = {
    id: number;
    name: string;
    customer_name: string | null;
    region_name: string | null;
};

type Asset = {
    id: number;
    customer_id: number;
    customer_branch_id: number | null;
    customer: string | null;
    branch: string | null;
    region: string | null;
    cooler_id: string;
    unit_serial: string | null;
    cooler_type: string | null;
    section: string | null;
    water_source: string | null;
    designated_technician_id: number | null;
    designated_technician: string | null;
    status: string;
};

type AssetForm = {
    customer_branch_id: string;
    cooler_id: string;
    unit_serial: string;
    cooler_type: string;
    section: string;
    water_source: string;
    designated_technician_id: string;
    status: string;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Assets', href: '/assets' }];

function buildEmptyForm(statuses: string[]): AssetForm {
    return {
        customer_branch_id: '',
        cooler_id: '',
        unit_serial: '',
        cooler_type: '',
        section: '',
        water_source: '',
        designated_technician_id: 'none',
        status: statuses[0] ?? 'active',
    };
}

export default function AssetsIndex({
    assets,
    branches,
    technicians,
    statuses,
    canManage,
    flash,
}: {
    assets: Asset[];
    branches: BranchOption[];
    technicians: Option[];
    statuses: string[];
    canManage: boolean;
    flash?: { success?: string | null; error?: string | null };
}) {
    const [form, setForm] = useState<AssetForm>(buildEmptyForm(statuses));
    const [editing, setEditing] = useState<Asset | null>(null);
    const [editForm, setEditForm] = useState<AssetForm>(
        buildEmptyForm(statuses),
    );
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [creating, setCreating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const { toast } = useToast();

    useFlashToasts(flash);

    const submitCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.post('/assets', normalizeForm(form), {
            onStart: () => setCreating(true),
            onFinish: () => setCreating(false),
            onSuccess: () => {
                setForm(buildEmptyForm(statuses));
                setShowCreateModal(false);
            },
            onError: () =>
                toast({
                    variant: 'error',
                    title: 'Unable to create asset',
                    description: 'Check the form and try again.',
                }),
        });
    };

    const openEdit = (asset: Asset) => {
        setEditing(asset);
        setEditForm({
            customer_branch_id: asset.customer_branch_id
                ? String(asset.customer_branch_id)
                : '',
            cooler_id: asset.cooler_id,
            unit_serial: asset.unit_serial ?? '',
            cooler_type: asset.cooler_type ?? '',
            section: asset.section ?? '',
            water_source: asset.water_source ?? '',
            designated_technician_id: asset.designated_technician_id
                ? String(asset.designated_technician_id)
                : 'none',
            status: asset.status,
        });
    };

    const saveEdit = () => {
        if (!editing) return;
        router.patch(`/assets/${editing.id}`, normalizeForm(editForm), {
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onSuccess: () => setEditing(null),
            onError: () =>
                toast({
                    variant: 'error',
                    title: 'Unable to update asset',
                    description: 'Check the form and try again.',
                }),
        });
    };

    const remove = (asset: Asset) => {
        if (
            confirm(
                `Delete asset ${asset.cooler_id}? This action cannot be undone.`,
            )
        ) {
            router.delete(`/assets/${asset.id}`, {
                onStart: () => setDeletingId(asset.id),
                onFinish: () => setDeletingId(null),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to delete asset',
                        description: 'Please try again.',
                    }),
            });
        }
    };

    const activeAssets = assets.filter((a) => a.status === 'active');
    const inactiveAssets = assets.filter((a) => a.status !== 'active');
    const assignedAssets = assets.filter((a) => a.designated_technician_id);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Assets" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4 md:p-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <Heading
                            title="Assets"
                            description="Manage water cooler units, assignments, and maintenance tracking."
                        />
                    </div>
                    {canManage && (
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            className="w-full md:w-auto"
                        >
                            <PackagePlus className="mr-2 h-4 w-4" />
                            Add Asset
                        </Button>
                    )}
                </div>

                {/* Stats Overview */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Total Assets
                                    </p>
                                    <p className="text-3xl font-bold">
                                        {assets.length}
                                    </p>
                                </div>
                                <div className="rounded-full bg-blue-100 p-3">
                                    <Package className="h-6 w-6 text-blue-600" />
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
                                        {activeAssets.length}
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
                                        {inactiveAssets.length}
                                    </p>
                                </div>
                                <div className="rounded-full bg-slate-100 p-3">
                                    <XCircle className="h-6 w-6 text-slate-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Assigned
                                    </p>
                                    <p className="text-3xl font-bold">
                                        {assignedAssets.length}
                                    </p>
                                </div>
                                <div className="rounded-full bg-purple-100 p-3">
                                    <User className="h-6 w-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Assets Table */}
                <div className="rounded-lg border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Cooler ID</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Details</TableHead>
                                <TableHead>Technician</TableHead>
                                <TableHead>Status</TableHead>
                                {canManage && (
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                )}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assets.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={canManage ? 7 : 6}
                                        className="h-32 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center py-8">
                                            <div className="mb-4 rounded-full bg-slate-100 p-4">
                                                <Package className="h-8 w-8 text-slate-400" />
                                            </div>
                                            <h3 className="mb-2 text-lg font-semibold">
                                                No assets yet
                                            </h3>
                                            <p className="mb-4 text-sm text-muted-foreground">
                                                Get started by adding your first
                                                water cooler asset.
                                            </p>
                                            {canManage && (
                                                <Button
                                                    onClick={() =>
                                                        setShowCreateModal(true)
                                                    }
                                                >
                                                    <PackagePlus className="mr-2 h-4 w-4" />
                                                    Add Asset
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                assets.map((asset) => (
                                    <TableRow
                                        key={asset.id}
                                        className="hover:bg-muted/50"
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Package className="h-4 w-4 text-muted-foreground" />
                                                <span className="font-medium">
                                                    {asset.cooler_id}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {asset.customer ? (
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                                                        <span>
                                                            {asset.customer}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground">
                                                        Branch:{' '}
                                                        {asset.branch ??
                                                            'Main Branch'}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {asset.region ? (
                                                <div className="flex items-center gap-2 text-sm">
                                                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span>{asset.region}</span>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1 text-sm">
                                                {asset.unit_serial && (
                                                    <div className="flex items-center gap-1.5 text-muted-foreground">
                                                        <Hash className="h-3 w-3" />
                                                        <span className="text-xs">
                                                            {asset.unit_serial}
                                                        </span>
                                                    </div>
                                                )}
                                                {asset.cooler_type && (
                                                    <div className="flex items-center gap-1.5 text-muted-foreground">
                                                        <Grid3x3 className="h-3 w-3" />
                                                        <span className="text-xs">
                                                            {asset.cooler_type}
                                                        </span>
                                                    </div>
                                                )}
                                                {asset.section && (
                                                    <div className="flex items-center gap-1.5 text-muted-foreground">
                                                        <span className="text-xs">
                                                            Sec: {asset.section}
                                                        </span>
                                                    </div>
                                                )}
                                                {!asset.unit_serial &&
                                                    !asset.cooler_type &&
                                                    !asset.section && (
                                                        <span className="text-muted-foreground">
                                                            —
                                                        </span>
                                                    )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {asset.designated_technician ? (
                                                <div className="flex items-center gap-2">
                                                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span className="text-sm">
                                                        {
                                                            asset.designated_technician
                                                        }
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-muted-foreground">
                                                    Unassigned
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    asset.status === 'active'
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                                className={
                                                    asset.status === 'active'
                                                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                                                        : ''
                                                }
                                            >
                                                {asset.status === 'active' ? (
                                                    <>
                                                        <CheckCircle2 className="mr-1 h-3 w-3" />
                                                        Active
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle className="mr-1 h-3 w-3" />
                                                        {asset.status}
                                                    </>
                                                )}
                                            </Badge>
                                        </TableCell>
                                        {canManage && (
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            openEdit(asset)
                                                        }
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        disabled={
                                                            deletingId ===
                                                            asset.id
                                                        }
                                                        onClick={() =>
                                                            remove(asset)
                                                        }
                                                    >
                                                        {deletingId ===
                                                            asset.id ? (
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
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <PackagePlus className="h-5 w-5" />
                            Create New Asset
                        </DialogTitle>
                        <DialogDescription>
                            New assets automatically generate quarterly
                            maintenance schedules for the current year.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitCreate}>
                        <div className="grid gap-4 py-4 md:grid-cols-2">
                            <AssetFields
                                form={form}
                                setForm={setForm}
                                branches={branches}
                                technicians={technicians}
                                statuses={statuses}
                            />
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
                                    <PackagePlus className="mr-2 h-4 w-4" />
                                )}
                                Create Asset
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
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Pencil className="h-5 w-5" />
                            Edit Asset
                        </DialogTitle>
                        <DialogDescription>
                            Update asset details, location, and technician
                            assignment.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4 md:grid-cols-2">
                        <AssetFields
                            form={editForm}
                            setForm={setEditForm}
                            branches={branches}
                            technicians={technicians}
                            statuses={statuses}
                        />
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

function AssetFields({
    form,
    setForm,
    branches,
    technicians,
    statuses,
}: {
    form: AssetForm;
    setForm: (value: AssetForm) => void;
    branches: BranchOption[];
    technicians: Option[];
    statuses: string[];
}) {
    return (
        <>
            <Field label="Customer Branch" required>
                <Combobox
                    value={form.customer_branch_id}
                    onValueChange={(value) =>
                        setForm({ ...form, customer_branch_id: value })
                    }
                    options={branches.map((branch) => {
                        const baseLabel = branch.customer_name
                            ? `${branch.customer_name} - ${branch.name}`
                            : branch.name;
                        const label = branch.region_name
                            ? `${baseLabel} (${branch.region_name})`
                            : baseLabel;
                        return {
                            value: String(branch.id),
                            label,
                            keywords: `${branch.customer_name ?? ''} ${
                                branch.name
                            } ${branch.region_name ?? ''}`.trim(),
                        };
                    })}
                    placeholder="Select branch"
                    searchPlaceholder="Search branches..."
                />
            </Field>
            <Field label="Cooler ID" required>
                <Input
                    value={form.cooler_id}
                    onChange={(event) =>
                        setForm({ ...form, cooler_id: event.target.value })
                    }
                    placeholder="e.g., CL-001"
                    required
                />
            </Field>
            <Field label="Unit Serial">
                <Input
                    value={form.unit_serial}
                    onChange={(event) =>
                        setForm({ ...form, unit_serial: event.target.value })
                    }
                    placeholder="Serial number"
                />
            </Field>
            <Field label="Cooler Type">
                <Input
                    value={form.cooler_type}
                    onChange={(event) =>
                        setForm({ ...form, cooler_type: event.target.value })
                    }
                    placeholder="e.g., Industrial"
                />
            </Field>
            <Field label="Section">
                <Input
                    value={form.section}
                    onChange={(event) =>
                        setForm({ ...form, section: event.target.value })
                    }
                    placeholder="Building section"
                />
            </Field>
            <Field label="Water Source">
                <Input
                    value={form.water_source}
                    onChange={(event) =>
                        setForm({ ...form, water_source: event.target.value })
                    }
                    placeholder="e.g., Municipal"
                />
            </Field>
            <Field label="Designated Technician">
                <Combobox
                    value={form.designated_technician_id}
                    onValueChange={(value) =>
                        setForm({
                            ...form,
                            designated_technician_id: value,
                        })
                    }
                    options={[
                        { value: 'none', label: 'Unassigned' },
                        ...technicians.map((technician) => ({
                            value: String(technician.id),
                            label: technician.name,
                        })),
                    ]}
                    placeholder="Select technician"
                    searchPlaceholder="Search technicians..."
                />
            </Field>
            <Field label="Status" required>
                <Combobox
                    value={form.status}
                    onValueChange={(value) =>
                        setForm({ ...form, status: value })
                    }
                    options={statuses.map((status) => ({
                        value: status,
                        label:
                            status.charAt(0).toUpperCase() + status.slice(1),
                    }))}
                    placeholder="Select status"
                    searchPlaceholder="Search statuses..."
                />
            </Field>
        </>
    );
}

function normalizeForm(form: AssetForm) {
    return {
        customer_branch_id: Number(form.customer_branch_id),
        cooler_id: form.cooler_id,
        unit_serial: form.unit_serial || null,
        cooler_type: form.cooler_type || null,
        section: form.section || null,
        water_source: form.water_source || null,
        designated_technician_id:
            form.designated_technician_id &&
            form.designated_technician_id !== 'none'
                ? Number(form.designated_technician_id)
                : null,
        status: form.status,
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
