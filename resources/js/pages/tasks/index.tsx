import { Head, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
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
import { useMemo, useState } from 'react';
import {
    Calendar,
    CheckCircle2,
    Clock,
    AlertCircle,
    Filter,
    User,
    MapPin,
    FileText,
    X,
    ChevronRight,
    Building2,
    ArrowLeft,
} from 'lucide-react';

type Option = { id: number; name: string };

type ScheduleTask = {
    id: number;
    year: number;
    quarter: number;
    quarter_label: string;
    customer: string;
    asset: {
        id: number;
        cooler_id: string;
        unit_serial: string | null;
        section: string | null;
    };
    region: string | null;
    assigned_technician_id: number | null;
    technician: string | null;
    due_date: string | null;
    status: string;
    updated_at: string | null;
    log: {
        service_date: string | null;
        result_status: string;
        remarks: string | null;
    } | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
};

type LogForm = {
    service_date: string;
    technician_id: string;
    result_status: string;
    remarks: string;
    issues_found: string;
    actions_taken: string;
    next_recommendation: string;
};

type CustomerGroup = {
    customer: string;
    region: string | null;
    tasks: ScheduleTask[];
    stats: {
        total: number;
        pending: number;
        overdue: number;
        completed: number;
    };
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Quarterly Tasks',
        href: '/tasks',
    },
];

export default function TasksIndex({
    tasks,
    statuses,
    quarters,
    years,
    filters,
    technicians,
    regions,
    result_statuses,
    canManage,
    today,
    flash,
}: {
    tasks: Paginated<ScheduleTask>;
    statuses: string[];
    quarters: number[];
    years: number[];
    filters: {
        year: number;
        quarter: number | null;
        status: string | null;
        region_id: number | null;
        technician_id: number | null;
    };
    technicians: Option[];
    regions: Option[];
    result_statuses: string[];
    canManage: boolean;
    today: string;
    flash?: { success?: string | null };
}) {
    const [logDialogOpen, setLogDialogOpen] = useState(false);
    const [filterDialogOpen, setFilterDialogOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<ScheduleTask | null>(null);
    const [selectedCustomer, setSelectedCustomer] =
        useState<CustomerGroup | null>(null);
    const [form, setForm] = useState<LogForm>({
        service_date: today,
        technician_id: '',
        result_status: result_statuses[0] ?? 'completed',
        remarks: '',
        issues_found: '',
        actions_taken: '',
        next_recommendation: '',
    });
    const [assigningId, setAssigningId] = useState<number | null>(null);
    const [savingLog, setSavingLog] = useState(false);
    const { toast } = useToast();

    useFlashToasts(flash);

    // Group tasks by customer
    const customerGroups = useMemo(() => {
        const groups = new Map<string, CustomerGroup>();

        tasks.data.forEach((task) => {
            if (!groups.has(task.customer)) {
                groups.set(task.customer, {
                    customer: task.customer,
                    region: task.region,
                    tasks: [],
                    stats: {
                        total: 0,
                        pending: 0,
                        overdue: 0,
                        completed: 0,
                    },
                });
            }

            const group = groups.get(task.customer)!;
            group.tasks.push(task);
            group.stats.total++;

            if (task.status === 'pending') group.stats.pending++;
            else if (task.status === 'overdue') group.stats.overdue++;
            else if (task.status === 'completed') group.stats.completed++;
        });

        return Array.from(groups.values()).sort((a, b) =>
            a.customer.localeCompare(b.customer),
        );
    }, [tasks.data]);

    const counters = useMemo(
        () => ({
            all: tasks.data.length,
            customers: customerGroups.length,
            pending: tasks.data.filter((task) => task.status === 'pending')
                .length,
            overdue: tasks.data.filter((task) => task.status === 'overdue')
                .length,
            completed: tasks.data.filter((task) => task.status === 'completed')
                .length,
        }),
        [tasks.data, customerGroups.length],
    );

    const applyFilters = (changes: Record<string, string | number | null>) => {
        router.get(
            '/tasks',
            {
                ...filters,
                ...changes,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const assignTechnician = (taskId: number, assignedTechnicianId: string) => {
        router.patch(
            `/tasks/${taskId}/assignment`,
            {
                assigned_technician_id: assignedTechnicianId || null,
            },
            {
                preserveScroll: true,
                onStart: () => setAssigningId(taskId),
                onFinish: () => setAssigningId(null),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to update assignment',
                        description: 'Please try again.',
                    }),
            },
        );
    };

    const openLogDialog = (task: ScheduleTask) => {
        setSelectedTask(task);
        setForm({
            service_date: task.log?.service_date ?? today,
            technician_id: task.assigned_technician_id
                ? String(task.assigned_technician_id)
                : '',
            result_status:
                task.log?.result_status ?? result_statuses[0] ?? 'completed',
            remarks: task.log?.remarks ?? '',
            issues_found: '',
            actions_taken: '',
            next_recommendation: '',
        });
        setLogDialogOpen(true);
    };

    const submitLog = () => {
        if (!selectedTask) {
            return;
        }

        router.post(
            `/tasks/${selectedTask.id}/logs`,
            {
                ...form,
                technician_id: form.technician_id || null,
            },
            {
                preserveScroll: true,
                onStart: () => setSavingLog(true),
                onFinish: () => setSavingLog(false),
                onSuccess: () => setLogDialogOpen(false),
                onError: () =>
                    toast({
                        variant: 'error',
                        title: 'Unable to save maintenance log',
                        description: 'Check the form and try again.',
                    }),
            },
        );
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircle2 className="h-4 w-4" />;
            case 'overdue':
                return <AlertCircle className="h-4 w-4" />;
            case 'pending':
                return <Clock className="h-4 w-4" />;
            default:
                return <Clock className="h-4 w-4" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'overdue':
                return 'bg-red-50 text-red-700 border-red-200';
            case 'pending':
                return 'bg-amber-50 text-amber-700 border-amber-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    const activeFiltersCount = [
        filters.quarter,
        filters.status,
        filters.region_id,
        filters.technician_id,
    ].filter((f) => f !== null && f !== '').length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Quarterly Tasks" />

            {/* Main View */}
            <div
                className={`flex h-full flex-1 flex-col gap-6 overflow-x-auto p-6 ${selectedCustomer ? 'hidden' : ''}`}
            >
                {/* Header Section */}
                <div className="flex flex-col gap-2">
                    <Heading
                        title="Quarterly Maintenance Tasks"
                        description="Track quarterly schedules, assign technicians, and manage maintenance logs for all assets."
                    />
                </div>

                {/* Stats Overview */}
                <div className="grid gap-4 md:grid-cols-5">
                    <StatCard
                        label="Total Tasks"
                        value={counters.all}
                        icon={<FileText className="h-5 w-5" />}
                        trend="neutral"
                    />
                    <StatCard
                        label="Customers"
                        value={counters.customers}
                        icon={<Building2 className="h-5 w-5" />}
                        trend="neutral"
                    />
                    <StatCard
                        label="Pending"
                        value={counters.pending}
                        icon={<Clock className="h-5 w-5" />}
                        trend="warning"
                    />
                    <StatCard
                        label="Overdue"
                        value={counters.overdue}
                        icon={<AlertCircle className="h-5 w-5" />}
                        trend="danger"
                    />
                    <StatCard
                        label="Completed"
                        value={counters.completed}
                        icon={<CheckCircle2 className="h-5 w-5" />}
                        trend="success"
                    />
                </div>

                {/* Filter Trigger Card */}
                <Card>
                    <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <Filter className="h-5 w-5 text-muted-foreground" />
                            <div>
                                <p className="text-sm font-medium">
                                    {activeFiltersCount > 0
                                        ? `${activeFiltersCount} filter${activeFiltersCount > 1 ? 's' : ''} active`
                                        : 'No filters applied'}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {filters.year}
                                    {filters.quarter
                                        ? ` · Q${filters.quarter}`
                                        : ''}
                                    {filters.status
                                        ? ` · ${filters.status}`
                                        : ''}
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setFilterDialogOpen(true)}
                        >
                            <Filter className="mr-2 h-4 w-4" />
                            Manage Filters
                        </Button>
                    </CardContent>
                </Card>

                {/* Customer Groups Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Customers</CardTitle>
                                <CardDescription>
                                    {customerGroups.length} customer
                                    {customerGroups.length !== 1
                                        ? 's'
                                        : ''}{' '}
                                    with tasks
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {customerGroups.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 py-12">
                                <Building2 className="mb-3 h-12 w-12 text-gray-400" />
                                <p className="text-lg font-medium text-gray-900">
                                    No customers found
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    Try adjusting your filters to see more
                                    results
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-[300px]">
                                                    Customer
                                                </TableHead>
                                                <TableHead>Region</TableHead>
                                                <TableHead className="text-center">
                                                    Total Tasks
                                                </TableHead>
                                                <TableHead className="text-center">
                                                    Pending
                                                </TableHead>
                                                <TableHead className="text-center">
                                                    Overdue
                                                </TableHead>
                                                <TableHead className="text-center">
                                                    Completed
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    Actions
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {customerGroups.map((group) => (
                                                <TableRow
                                                    key={group.customer}
                                                    className="cursor-pointer hover:bg-gray-50"
                                                    onClick={() =>
                                                        setSelectedCustomer(
                                                            group,
                                                        )
                                                    }
                                                >
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Building2 className="h-4 w-4 text-gray-400" />
                                                            <span className="font-medium text-gray-900">
                                                                {group.customer}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {group.region ? (
                                                            <div className="flex items-center gap-1.5">
                                                                <MapPin className="h-4 w-4 text-gray-400" />
                                                                <span className="text-sm">
                                                                    {
                                                                        group.region
                                                                    }
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm text-gray-400">
                                                                Not set
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Badge variant="outline">
                                                            {group.stats.total}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        {group.stats.pending >
                                                        0 ? (
                                                            <Badge className="border-amber-200 bg-amber-50 text-amber-700">
                                                                {
                                                                    group.stats
                                                                        .pending
                                                                }
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-sm text-gray-400">
                                                                0
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        {group.stats.overdue >
                                                        0 ? (
                                                            <Badge className="border-red-200 bg-red-50 text-red-700">
                                                                {
                                                                    group.stats
                                                                        .overdue
                                                                }
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-sm text-gray-400">
                                                                0
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        {group.stats.completed >
                                                        0 ? (
                                                            <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                                                                {
                                                                    group.stats
                                                                        .completed
                                                                }
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-sm text-gray-400">
                                                                0
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedCustomer(
                                                                    group,
                                                                );
                                                            }}
                                                        >
                                                            View Tasks
                                                            <ChevronRight className="ml-1 h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Pagination */}
                                {tasks.last_page > 1 && (
                                    <div className="flex items-center justify-between pt-4">
                                        <p className="text-sm text-muted-foreground">
                                            Page {tasks.current_page} of{' '}
                                            {tasks.last_page}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    tasks.current_page <= 1
                                                }
                                                onClick={() =>
                                                    applyFilters({
                                                        page:
                                                            tasks.current_page -
                                                            1,
                                                    })
                                                }
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={
                                                    tasks.current_page >=
                                                    tasks.last_page
                                                }
                                                onClick={() =>
                                                    applyFilters({
                                                        page:
                                                            tasks.current_page +
                                                            1,
                                                    })
                                                }
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Customer Detail Drawer */}
            {selectedCustomer && (
                <div className="fixed inset-0 z-50 bg-background">
                    <div className="flex h-full flex-col">
                        {/* Drawer Header */}
                        <div className="border-b bg-white px-6 py-4">
                            <div className="flex items-center gap-4">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedCustomer(null)}
                                >
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Back to Customers
                                </Button>
                                <div className="h-6 w-px bg-gray-300" />
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <Building2 className="h-5 w-5 text-gray-400" />
                                        <h2 className="text-xl font-semibold">
                                            {selectedCustomer.customer}
                                        </h2>
                                    </div>
                                    {selectedCustomer.region && (
                                        <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {selectedCustomer.region}
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant="outline">
                                        {selectedCustomer.stats.total} Tasks
                                    </Badge>
                                    {selectedCustomer.stats.pending > 0 && (
                                        <Badge className="border-amber-200 bg-amber-50 text-amber-700">
                                            {selectedCustomer.stats.pending}{' '}
                                            Pending
                                        </Badge>
                                    )}
                                    {selectedCustomer.stats.overdue > 0 && (
                                        <Badge className="border-red-200 bg-red-50 text-red-700">
                                            {selectedCustomer.stats.overdue}{' '}
                                            Overdue
                                        </Badge>
                                    )}
                                    {selectedCustomer.stats.completed > 0 && (
                                        <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                                            {selectedCustomer.stats.completed}{' '}
                                            Completed
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Drawer Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Maintenance Tasks</CardTitle>
                                    <CardDescription>
                                        All scheduled maintenance tasks for this
                                        customer
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="rounded-md border">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Asset</TableHead>
                                                    <TableHead>
                                                        Period
                                                    </TableHead>
                                                    <TableHead>
                                                        Due Date
                                                    </TableHead>
                                                    <TableHead>
                                                        Status
                                                    </TableHead>
                                                    <TableHead>
                                                        Technician
                                                    </TableHead>
                                                    <TableHead className="text-right">
                                                        Actions
                                                    </TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {selectedCustomer.tasks.map(
                                                    (task) => (
                                                        <TableRow key={task.id}>
                                                            <TableCell>
                                                                <div>
                                                                    <p className="font-medium text-gray-900">
                                                                        {
                                                                            task
                                                                                .asset
                                                                                .cooler_id
                                                                        }
                                                                    </p>
                                                                    {task.asset
                                                                        .section && (
                                                                        <p className="text-sm text-gray-500">
                                                                            {
                                                                                task
                                                                                    .asset
                                                                                    .section
                                                                            }
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-1.5">
                                                                    <Calendar className="h-4 w-4 text-gray-400" />
                                                                    <span className="text-sm">
                                                                        {
                                                                            task.quarter_label
                                                                        }{' '}
                                                                        {
                                                                            task.year
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                {task.due_date ? (
                                                                    <span className="text-sm">
                                                                        {
                                                                            task.due_date
                                                                        }
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-sm text-gray-400">
                                                                        Not set
                                                                    </span>
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                <Badge
                                                                    className={`flex w-fit items-center gap-1.5 ${getStatusColor(task.status)}`}
                                                                >
                                                                    {getStatusIcon(
                                                                        task.status,
                                                                    )}
                                                                    <span className="capitalize">
                                                                        {
                                                                            task.status
                                                                        }
                                                                    </span>
                                                                </Badge>
                                                                {task.log && (
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="mt-1 border-blue-200 bg-blue-50 text-blue-700"
                                                                    >
                                                                        Logged
                                                                    </Badge>
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                {canManage ? (
                                                                    <div className="flex items-center gap-2">
                                                                        <Combobox
                                                                            value={String(
                                                                                task.assigned_technician_id ??
                                                                                    '',
                                                                            )}
                                                                            onValueChange={(
                                                                                value,
                                                                            ) =>
                                                                                assignTechnician(
                                                                                    task.id,
                                                                                    value,
                                                                                )
                                                                            }
                                                                            options={[
                                                                                {
                                                                                    value: '',
                                                                                    label: 'Unassigned',
                                                                                },
                                                                                ...technicians.map(
                                                                                    (
                                                                                        technician,
                                                                                    ) => ({
                                                                                        value: String(
                                                                                            technician.id,
                                                                                        ),
                                                                                        label: technician.name,
                                                                                    }),
                                                                                ),
                                                                            ]}
                                                                            placeholder="Unassigned"
                                                                            searchPlaceholder="Search technicians..."
                                                                            disabled={
                                                                                assigningId ===
                                                                                task.id
                                                                            }
                                                                            buttonClassName="h-8 w-[180px] text-sm"
                                                                        />
                                                                        {assigningId ===
                                                                            task.id && (
                                                                            <Spinner className="h-4 w-4 text-slate-500" />
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex items-center gap-1.5">
                                                                        <User className="h-4 w-4 text-gray-400" />
                                                                        <span className="text-sm">
                                                                            {task.technician ??
                                                                                'Unassigned'}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <Button
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        openLogDialog(
                                                                            task,
                                                                        )
                                                                    }
                                                                >
                                                                    {task.log
                                                                        ? 'Update'
                                                                        : 'Add Log'}
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ),
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            )}

            {/* Filter Dialog */}
            <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
                <DialogContent className="max-h-[85vh] max-w-2xl overflow-hidden p-0">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Filter Tasks
                        </DialogTitle>
                        <DialogDescription>
                            Refine your task view by period, status, region, and
                            technician assignment.
                        </DialogDescription>
                    </DialogHeader>

                    <div
                        className="overflow-y-auto px-6 py-4"
                        style={{ maxHeight: 'calc(85vh - 180px)' }}
                    >
                        <div className="space-y-6">
                            {/* Period Section */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Time Period
                                </h3>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <FilterSelect
                                        label="Year"
                                        value={filters.year}
                                        options={years.map((year) => ({
                                            value: year,
                                            label: String(year),
                                        }))}
                                        onChange={(value) =>
                                            applyFilters({
                                                year: Number(value),
                                            })
                                        }
                                    />
                                    <FilterSelect
                                        label="Quarter"
                                        value={filters.quarter ?? ''}
                                        options={[
                                            {
                                                value: '',
                                                label: 'All quarters',
                                            },
                                            ...quarters.map((quarter) => ({
                                                value: quarter,
                                                label: `Q${quarter}`,
                                            })),
                                        ]}
                                        onChange={(value) =>
                                            applyFilters({
                                                quarter:
                                                    value === ''
                                                        ? null
                                                        : Number(value),
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            {/* Status Section */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Task Status
                                </h3>
                                <FilterSelect
                                    label="Status"
                                    value={filters.status ?? ''}
                                    options={[
                                        { value: '', label: 'All statuses' },
                                        ...statuses.map((status) => ({
                                            value: status,
                                            label:
                                                status.charAt(0).toUpperCase() +
                                                status
                                                    .slice(1)
                                                    .replace('_', ' '),
                                        })),
                                    ]}
                                    onChange={(value) =>
                                        applyFilters({ status: value || null })
                                    }
                                />
                            </div>

                            {/* Assignment Section */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-900">
                                    Assignment
                                </h3>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <FilterSelect
                                        label="Region"
                                        value={filters.region_id ?? ''}
                                        options={[
                                            { value: '', label: 'All regions' },
                                            ...regions.map((region) => ({
                                                value: region.id,
                                                label: region.name,
                                            })),
                                        ]}
                                        onChange={(value) =>
                                            applyFilters({
                                                region_id:
                                                    value === ''
                                                        ? null
                                                        : Number(value),
                                            })
                                        }
                                    />
                                    <FilterSelect
                                        label="Technician"
                                        value={filters.technician_id ?? ''}
                                        options={[
                                            {
                                                value: '',
                                                label: 'All technicians',
                                            },
                                            ...technicians.map(
                                                (technician) => ({
                                                    value: technician.id,
                                                    label: technician.name,
                                                }),
                                            ),
                                        ]}
                                        onChange={(value) =>
                                            applyFilters({
                                                technician_id:
                                                    value === ''
                                                        ? null
                                                        : Number(value),
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            {/* Active Filters Summary */}
                            {activeFiltersCount > 0 && (
                                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-blue-900">
                                                Active Filters
                                            </p>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                {filters.quarter && (
                                                    <Badge variant="secondary">
                                                        Q{filters.quarter}
                                                    </Badge>
                                                )}
                                                {filters.status && (
                                                    <Badge variant="secondary">
                                                        {filters.status}
                                                    </Badge>
                                                )}
                                                {filters.region_id && (
                                                    <Badge variant="secondary">
                                                        {
                                                            regions.find(
                                                                (r) =>
                                                                    r.id ===
                                                                    filters.region_id,
                                                            )?.name
                                                        }
                                                    </Badge>
                                                )}
                                                {filters.technician_id && (
                                                    <Badge variant="secondary">
                                                        {
                                                            technicians.find(
                                                                (t) =>
                                                                    t.id ===
                                                                    filters.technician_id,
                                                            )?.name
                                                        }
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                applyFilters({
                                                    quarter: null,
                                                    status: null,
                                                    region_id: null,
                                                    technician_id: null,
                                                })
                                            }
                                        >
                                            <X className="mr-1 h-4 w-4" />
                                            Clear All
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="px-6 pb-6">
                        <Button
                            variant="outline"
                            onClick={() => setFilterDialogOpen(false)}
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Log Dialog */}
            <Dialog open={logDialogOpen} onOpenChange={setLogDialogOpen}>
                <DialogContent className="max-h-[85vh] max-w-2xl overflow-hidden p-0">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle>Maintenance Log Entry</DialogTitle>
                        <DialogDescription>
                            {selectedTask && (
                                <div className="mt-2 space-y-1">
                                    <p className="font-medium text-foreground">
                                        {selectedTask.customer}
                                    </p>
                                    <p className="text-sm">
                                        {selectedTask.asset.cooler_id} ·{' '}
                                        {selectedTask.quarter_label}{' '}
                                        {selectedTask.year}
                                    </p>
                                </div>
                            )}
                        </DialogDescription>
                    </DialogHeader>

                    <div
                        className="overflow-y-auto px-6 py-4"
                        style={{ maxHeight: 'calc(85vh - 180px)' }}
                    >
                        <div className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="service_date">
                                        Service Date
                                    </Label>
                                    <Input
                                        id="service_date"
                                        type="date"
                                        value={form.service_date}
                                        onChange={(event) =>
                                            setForm((current) => ({
                                                ...current,
                                                service_date:
                                                    event.target.value,
                                            }))
                                        }
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="result_status">
                                        Result Status
                                    </Label>
                                    <Combobox
                                        value={form.result_status}
                                        onValueChange={(value) =>
                                            setForm((current) => ({
                                                ...current,
                                                result_status: value,
                                            }))
                                        }
                                        options={result_statuses.map(
                                            (resultStatus) => ({
                                                value: resultStatus,
                                                label:
                                                    resultStatus
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                    resultStatus
                                                        .slice(1)
                                                        .replace('_', ' '),
                                            }),
                                        )}
                                        placeholder="Select status"
                                        searchPlaceholder="Search statuses..."
                                        buttonClassName="h-10"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="technician_id">
                                    Technician
                                </Label>
                                <Combobox
                                    value={form.technician_id}
                                    onValueChange={(value) =>
                                        setForm((current) => ({
                                            ...current,
                                            technician_id: value,
                                        }))
                                    }
                                    options={[
                                        {
                                            value: '',
                                            label: 'Use assigned technician',
                                        },
                                        ...technicians.map((technician) => ({
                                            value: String(technician.id),
                                            label: technician.name,
                                        })),
                                    ]}
                                    placeholder="Use assigned technician"
                                    searchPlaceholder="Search technicians..."
                                    buttonClassName="h-10"
                                />
                            </div>

                            <TextField
                                label="Remarks"
                                value={form.remarks}
                                onChange={(value) =>
                                    setForm((current) => ({
                                        ...current,
                                        remarks: value,
                                    }))
                                }
                                placeholder="General notes or observations..."
                            />

                            <TextField
                                label="Issues Found"
                                value={form.issues_found}
                                onChange={(value) =>
                                    setForm((current) => ({
                                        ...current,
                                        issues_found: value,
                                    }))
                                }
                                placeholder="Describe any problems identified..."
                            />

                            <TextField
                                label="Actions Taken"
                                value={form.actions_taken}
                                onChange={(value) =>
                                    setForm((current) => ({
                                        ...current,
                                        actions_taken: value,
                                    }))
                                }
                                placeholder="What was done to address issues..."
                            />

                            <TextField
                                label="Next Recommendation"
                                value={form.next_recommendation}
                                onChange={(value) =>
                                    setForm((current) => ({
                                        ...current,
                                        next_recommendation: value,
                                    }))
                                }
                                placeholder="Future actions or follow-ups needed..."
                            />
                        </div>
                    </div>

                    <DialogFooter className="px-6 pb-6">
                        <Button
                            variant="outline"
                            onClick={() => setLogDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={submitLog} disabled={savingLog}>
                            {savingLog && <Spinner className="mr-2" />}
                            Save Log
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

function StatCard({
    label,
    value,
    icon,
    trend,
}: {
    label: string;
    value: number;
    icon: React.ReactNode;
    trend: 'success' | 'warning' | 'danger' | 'neutral';
}) {
    const trendColors = {
        success: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        warning: 'bg-amber-50 text-amber-600 border-amber-100',
        danger: 'bg-red-50 text-red-600 border-red-100',
        neutral: 'bg-gray-50 text-gray-600 border-gray-100',
    };

    return (
        <Card className="overflow-hidden">
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">
                            {label}
                        </p>
                        <p className="text-3xl font-bold tracking-tight">
                            {value}
                        </p>
                    </div>
                    <div
                        className={`rounded-lg border p-3 ${trendColors[trend]}`}
                    >
                        {icon}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

function FilterSelect({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: string | number;
    options: Array<{ value: string | number; label: string }>;
    onChange: (value: string) => void;
}) {
    return (
        <div className="grid gap-2">
            <Label className="text-sm font-medium">{label}</Label>
            <Combobox
                value={String(value)}
                onValueChange={onChange}
                options={options.map((option) => ({
                    value: String(option.value),
                    label: option.label,
                }))}
                placeholder={`Select ${label.toLowerCase()}`}
                searchPlaceholder={`Search ${label.toLowerCase()}...`}
                buttonClassName="h-10"
            />
        </div>
    );
}

function TextField({
    label,
    value,
    onChange,
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return (
        <div className="grid gap-2">
            <Label className="text-sm font-medium">{label}</Label>
            <textarea
                className="min-h-20 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}
