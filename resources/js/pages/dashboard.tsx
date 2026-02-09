import { Head, router } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Combobox } from '@/components/ui/combobox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';
import {
    TrendingUp,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Activity,
    Calendar,
    Filter,
    User,
    MapPin,
} from 'lucide-react';

type Option = { id: number; name: string };

type AttentionTask = {
    id: number;
    customer: string;
    asset: string;
    technician: string | null;
    due_date: string | null;
    status: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard({
    kpis,
    attention_tasks,
    filters,
    years,
    quarters,
    regions,
    technicians,
}: {
    kpis: {
        total_assets: number;
        completed: number;
        pending: number;
        overdue: number;
        completion_rate: number;
    };
    attention_tasks: AttentionTask[];
    filters: {
        year: number;
        quarter: number;
        region_id: number | null;
        technician_id: number | null;
    };
    years: number[];
    quarters: number[];
    regions: Option[];
    technicians: Option[];
}) {
    const onFilterChange = (field: string, value: string) => {
        router.get(
            dashboard().url,
            {
                ...filters,
                [field]: value || null,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const total = kpis.completed + kpis.pending + kpis.overdue;
    const chartData = [
        {
            status: 'Completed',
            count: kpis.completed,
            percentage: total > 0 ? (kpis.completed / total) * 100 : 0,
            color: 'bg-emerald-500',
        },
        {
            status: 'Pending',
            count: kpis.pending,
            percentage: total > 0 ? (kpis.pending / total) * 100 : 0,
            color: 'bg-amber-500',
        },
        {
            status: 'Overdue',
            count: kpis.overdue,
            percentage: total > 0 ? (kpis.overdue / total) * 100 : 0,
            color: 'bg-red-500',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto p-6">
                {/* Dashboard Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Maintenance Dashboard
                        </h1>
                        <p className="mt-1 text-muted-foreground">
                            Monitor quarterly maintenance compliance and
                            performance metrics
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="px-3 py-1">
                            <Calendar className="mr-1.5 h-3.5 w-3.5" />Q
                            {filters.quarter} {filters.year}
                        </Badge>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <Filter className="h-4 w-4" />
                                    Filters
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[640px]">
                                <DialogHeader>
                                    <DialogTitle>
                                        Filter dashboard
                                    </DialogTitle>
                                    <DialogDescription>
                                        Narrow results by time period, region,
                                        or technician.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="year"
                                            className="text-xs font-medium"
                                        >
                                            Year
                                        </Label>
                                        <Combobox
                                            value={String(filters.year)}
                                            onValueChange={(value) =>
                                                onFilterChange('year', value)
                                            }
                                            options={years.map((year) => ({
                                                value: String(year),
                                                label: String(year),
                                            }))}
                                            placeholder="Select year"
                                            searchPlaceholder="Search years..."
                                            buttonClassName="h-9"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="quarter"
                                            className="text-xs font-medium"
                                        >
                                            Quarter
                                        </Label>
                                        <Combobox
                                            value={String(filters.quarter)}
                                            onValueChange={(value) =>
                                                onFilterChange('quarter', value)
                                            }
                                            options={quarters.map((quarter) => ({
                                                value: String(quarter),
                                                label: `Q${quarter}`,
                                            }))}
                                            placeholder="Select quarter"
                                            searchPlaceholder="Search quarters..."
                                            buttonClassName="h-9"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="region"
                                            className="text-xs font-medium"
                                        >
                                            Region
                                        </Label>
                                        <Combobox
                                            value={String(
                                                filters.region_id ?? '',
                                            )}
                                            onValueChange={(value) =>
                                                onFilterChange('region_id', value)
                                            }
                                            options={[
                                                {
                                                    value: '',
                                                    label: 'All regions',
                                                },
                                                ...regions.map((region) => ({
                                                    value: String(region.id),
                                                    label: region.name,
                                                })),
                                            ]}
                                            placeholder="All regions"
                                            searchPlaceholder="Search regions..."
                                            buttonClassName="h-9"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="technician"
                                            className="text-xs font-medium"
                                        >
                                            Technician
                                        </Label>
                                        <Combobox
                                            value={String(
                                                filters.technician_id ?? '',
                                            )}
                                            onValueChange={(value) =>
                                                onFilterChange(
                                                    'technician_id',
                                                    value,
                                                )
                                            }
                                            options={[
                                                {
                                                    value: '',
                                                    label: 'All technicians',
                                                },
                                                ...technicians.map(
                                                    (technician) => ({
                                                        value: String(
                                                            technician.id,
                                                        ),
                                                        label: technician.name,
                                                    }),
                                                ),
                                            ]}
                                            placeholder="All technicians"
                                            searchPlaceholder="Search technicians..."
                                            buttonClassName="h-9"
                                        />
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid gap-4 md:grid-cols-5">
                    <KPICard
                        label="Total Assets"
                        value={kpis.total_assets}
                        icon={<Activity className="h-5 w-5" />}
                        iconColor="bg-blue-50 text-blue-600 border-blue-100"
                    />
                    <KPICard
                        label="Completed"
                        value={kpis.completed}
                        icon={<CheckCircle2 className="h-5 w-5" />}
                        iconColor="bg-emerald-50 text-emerald-600 border-emerald-100"
                    />
                    <KPICard
                        label="Pending"
                        value={kpis.pending}
                        icon={<Clock className="h-5 w-5" />}
                        iconColor="bg-amber-50 text-amber-600 border-amber-100"
                    />
                    <KPICard
                        label="Overdue"
                        value={kpis.overdue}
                        icon={<AlertTriangle className="h-5 w-5" />}
                        iconColor="bg-red-50 text-red-600 border-red-100"
                    />
                    <KPICard
                        label="Completion Rate"
                        value={`${kpis.completion_rate}%`}
                        icon={<TrendingUp className="h-5 w-5" />}
                        iconColor="bg-purple-50 text-purple-600 border-purple-100"
                        trend={
                            kpis.completion_rate >= 80
                                ? 'positive'
                                : kpis.completion_rate >= 50
                                  ? 'neutral'
                                  : 'negative'
                        }
                    />
                </div>

                {/* Charts and Data Section */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Status Distribution Chart */}
                    <Card className="lg:col-span-1">
                        <CardHeader>
                            <CardTitle>Status Distribution</CardTitle>
                            <CardDescription>
                                Breakdown of task statuses for Q
                                {filters.quarter} {filters.year}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {/* Donut Chart Visualization */}
                            <div className="space-y-4">
                                {/* Center Stats */}
                                <div className="flex flex-col items-center justify-center py-6">
                                    <div className="text-5xl font-bold">
                                        {total}
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                        Total Tasks
                                    </div>
                                </div>

                                {/* Progress Bars */}
                                <div className="space-y-4">
                                    {chartData.map((item) => (
                                        <div
                                            key={item.status}
                                            className="space-y-2"
                                        >
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="font-medium">
                                                    {item.status}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {item.count} (
                                                    {item.percentage.toFixed(0)}
                                                    %)
                                                </span>
                                            </div>
                                            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                                <div
                                                    className={`h-full transition-all ${item.color}`}
                                                    style={{
                                                        width: `${item.percentage}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Legend */}
                                <div className="flex items-center justify-around pt-4">
                                    <div className="flex items-center gap-2">
                                        <div className="h-3 w-3 rounded-full bg-emerald-500" />
                                        <span className="text-xs text-muted-foreground">
                                            Completed
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-3 w-3 rounded-full bg-amber-500" />
                                        <span className="text-xs text-muted-foreground">
                                            Pending
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-3 w-3 rounded-full bg-red-500" />
                                        <span className="text-xs text-muted-foreground">
                                            Overdue
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tasks Requiring Attention */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>
                                        Tasks Requiring Attention
                                    </CardTitle>
                                    <CardDescription>
                                        Pending and overdue maintenance tasks
                                    </CardDescription>
                                </div>
                                <Badge
                                    variant="destructive"
                                    className="px-3 py-1"
                                >
                                    {attention_tasks.length} Items
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {attention_tasks.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 py-12">
                                    <CheckCircle2 className="mb-3 h-12 w-12 text-emerald-500" />
                                    <p className="text-lg font-medium text-gray-900">
                                        All caught up!
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500">
                                        No pending or overdue tasks found
                                    </p>
                                </div>
                            ) : (
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Customer</TableHead>
                                                <TableHead>Asset</TableHead>
                                                <TableHead>
                                                    Technician
                                                </TableHead>
                                                <TableHead>Due Date</TableHead>
                                                <TableHead>Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {attention_tasks.map((task) => (
                                                <TableRow key={task.id}>
                                                    <TableCell className="font-medium">
                                                        {task.customer}
                                                    </TableCell>
                                                    <TableCell>
                                                        <code className="rounded bg-gray-100 px-2 py-1 text-xs">
                                                            {task.asset}
                                                        </code>
                                                    </TableCell>
                                                    <TableCell>
                                                        {task.technician ? (
                                                            <div className="flex items-center gap-1.5">
                                                                <User className="h-3.5 w-3.5 text-gray-400" />
                                                                <span className="text-sm">
                                                                    {
                                                                        task.technician
                                                                    }
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm text-gray-400">
                                                                Unassigned
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {task.due_date ? (
                                                            <span className="text-sm">
                                                                {task.due_date}
                                                            </span>
                                                        ) : (
                                                            <span className="text-sm text-gray-400">
                                                                Not set
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={
                                                                task.status ===
                                                                'overdue'
                                                                    ? 'destructive'
                                                                    : 'secondary'
                                                            }
                                                            className={
                                                                task.status ===
                                                                'pending'
                                                                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                                                                    : ''
                                                            }
                                                        >
                                                            {task.status ===
                                                                'overdue' && (
                                                                <AlertTriangle className="mr-1 h-3 w-3" />
                                                            )}
                                                            {task.status ===
                                                                'pending' && (
                                                                <Clock className="mr-1 h-3 w-3" />
                                                            )}
                                                            {task.status}
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Performance Insights */}
                <div className="grid gap-4 md:grid-cols-3">
                    <InsightCard
                        title="On-Time Completion"
                        value={`${kpis.completion_rate}%`}
                        description={
                            kpis.completion_rate >= 80
                                ? 'Excellent performance this quarter'
                                : kpis.completion_rate >= 50
                                  ? 'Good progress, room for improvement'
                                  : 'Needs attention to meet targets'
                        }
                        trend={
                            kpis.completion_rate >= 80
                                ? 'positive'
                                : kpis.completion_rate >= 50
                                  ? 'neutral'
                                  : 'negative'
                        }
                    />
                    <InsightCard
                        title="Outstanding Items"
                        value={kpis.pending + kpis.overdue}
                        description={`${kpis.pending} pending and ${kpis.overdue} overdue tasks`}
                        trend={kpis.overdue === 0 ? 'positive' : 'negative'}
                    />
                    <InsightCard
                        title="Task Coverage"
                        value={`${total}/${kpis.total_assets}`}
                        description="Scheduled tasks for active assets"
                        trend="neutral"
                    />
                </div>
            </div>
        </AppLayout>
    );
}

function KPICard({
    label,
    value,
    icon,
    iconColor,
    trend,
}: {
    label: string;
    value: number | string;
    icon: React.ReactNode;
    iconColor: string;
    trend?: 'positive' | 'neutral' | 'negative';
}) {
    return (
        <Card className="overflow-hidden transition-all hover:shadow-md">
            <CardContent className="p-6">
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">
                            {label}
                        </p>
                        <p className="text-3xl font-bold tracking-tight">
                            {value}
                        </p>
                    </div>
                    <div className={`rounded-lg border p-3 ${iconColor}`}>
                        {icon}
                    </div>
                </div>
                {trend && (
                    <div className="mt-4">
                        {trend === 'positive' && (
                            <div className="flex items-center gap-1 text-xs text-emerald-600">
                                <TrendingUp className="h-3 w-3" />
                                <span>On track</span>
                            </div>
                        )}
                        {trend === 'neutral' && (
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                                <Activity className="h-3 w-3" />
                                <span>Stable</span>
                            </div>
                        )}
                        {trend === 'negative' && (
                            <div className="flex items-center gap-1 text-xs text-red-600">
                                <AlertTriangle className="h-3 w-3" />
                                <span>Needs attention</span>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function InsightCard({
    title,
    value,
    description,
    trend,
}: {
    title: string;
    value: number | string;
    description: string;
    trend: 'positive' | 'neutral' | 'negative';
}) {
    const trendColors = {
        positive: 'border-l-emerald-500 bg-emerald-50/50',
        neutral: 'border-l-blue-500 bg-blue-50/50',
        negative: 'border-l-red-500 bg-red-50/50',
    };

    return (
        <Card className={`border-l-4 ${trendColors[trend]}`}>
            <CardContent className="p-6">
                <h3 className="text-sm font-medium text-muted-foreground">
                    {title}
                </h3>
                <p className="mt-2 text-2xl font-bold">{value}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                    {description}
                </p>
            </CardContent>
        </Card>
    );
}
