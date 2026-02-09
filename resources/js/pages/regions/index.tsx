import { Head, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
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
import { FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';

type Region = {
    id: number;
    name: string;
    customers_count: number;
    technicians_count: number;
    created_at: string | null;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Regions', href: '/regions' }];

export default function RegionsIndex({
    regions,
    canManage,
    flash,
}: {
    regions: Region[];
    canManage: boolean;
    flash?: { success?: string | null; error?: string | null };
}) {
    const [name, setName] = useState('');
    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState<Region | null>(null);
    const [editName, setEditName] = useState('');
    const [creating, setCreating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const { toast } = useToast();

    useFlashToasts(flash);

    const createRegion = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.post(
            '/regions',
            { name },
            {
                onStart: () => setCreating(true),
                onFinish: () => setCreating(false),
                onSuccess: () => {
                    setName('');
                    setCreateOpen(false);
                },
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to create region',
                        description: 'Check the form and try again.',
                    }),
            },
        );
    };

    const openEdit = (region: Region) => {
        setEditing(region);
        setEditName(region.name);
    };

    const saveEdit = () => {
        if (!editing) return;
        router.patch(
            `/regions/${editing.id}`,
            { name: editName },
            {
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onSuccess: () => setEditing(null),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to update region',
                        description: 'Check the form and try again.',
                    }),
            },
        );
    };

    const removeRegion = (region: Region) => {
        if (confirm(`Delete ${region.name}?`)) {
            router.delete(`/regions/${region.id}`, {
                onStart: () => setDeletingId(region.id),
                onFinish: () => setDeletingId(null),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to delete region',
                        description: 'Please try again.',
                    }),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Regions" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <Heading
                        title="Regions"
                        description="Manage coverage areas for customers and technicians."
                    />
                    {canManage && (
                        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create region
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-h-[85vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>Create region</DialogTitle>
                                    <DialogDescription>
                                        Add a new operational region to organize
                                        customers and technicians.
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={createRegion}>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">
                                                Region name
                                            </Label>
                                            <Input
                                                id="name"
                                                value={name}
                                                onChange={(event) =>
                                                    setName(event.target.value)
                                                }
                                                placeholder="e.g., North Region, Downtown, etc."
                                                required
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setCreateOpen(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button type="submit" disabled={creating}>
                                            {creating && (
                                                <Spinner className="mr-2" />
                                            )}
                                            Create region
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Regions ({regions.length})</CardTitle>
                        <CardDescription>
                            Operational coverage areas with customer and
                            technician counts.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Region Name</TableHead>
                                        <TableHead className="text-center">
                                            Customers
                                        </TableHead>
                                        <TableHead className="text-center">
                                            Technicians
                                        </TableHead>
                                        {canManage && (
                                            <TableHead className="text-right">
                                                Actions
                                            </TableHead>
                                        )}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {regions.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={canManage ? 4 : 3}
                                                className="h-24 text-center text-muted-foreground"
                                            >
                                                No regions found. Create one to
                                                get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        regions.map((region) => (
                                            <TableRow key={region.id}>
                                                <TableCell className="font-medium">
                                                    {region.name}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {region.customers_count}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {region.technicians_count}
                                                </TableCell>
                                                {canManage && (
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    openEdit(
                                                                        region,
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
                                                                    region.id
                                                                }
                                                                onClick={() =>
                                                                    removeRegion(
                                                                        region,
                                                                    )
                                                                }
                                                            >
                                                                {deletingId ===
                                                                    region.id && (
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
                        <DialogTitle>Edit region</DialogTitle>
                        <DialogDescription>
                            Update the region name.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="edit-name">Region name</Label>
                            <Input
                                id="edit-name"
                                value={editName}
                                onChange={(event) =>
                                    setEditName(event.target.value)
                                }
                                required
                            />
                        </div>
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
