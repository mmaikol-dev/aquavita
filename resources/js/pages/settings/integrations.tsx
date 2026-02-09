import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import SettingsLayout from '@/layouts/settings/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import {
    ExternalLink,
    FileSpreadsheet,
    Grid3x3,
    Link2,
    Sheet,
    Unlink,
    X,
} from 'lucide-react';

type SheetSummary = {
    id: string;
    name: string;
    lastSync: string;
    status: 'connected' | 'error';
};

type SheetRow = {
    id: string;
    asset: string;
    location: string;
    status: string;
    updated_at: string;
};

const sheets: SheetSummary[] = [
    {
        id: 'sheet-001',
        name: 'Asset Inventory',
        lastSync: '10 minutes ago',
        status: 'connected',
    },
    {
        id: 'sheet-002',
        name: 'Quarterly Tasks Export',
        lastSync: '2 hours ago',
        status: 'connected',
    },
];

const sheetRows: SheetRow[] = [
    {
        id: 'row-1',
        asset: 'CL-001',
        location: 'North Region - Main Office',
        status: 'active',
        updated_at: '2026-02-07 10:32',
    },
    {
        id: 'row-2',
        asset: 'CL-014',
        location: 'East Region - Warehouse',
        status: 'inactive',
        updated_at: '2026-02-06 16:18',
    },
    {
        id: 'row-3',
        asset: 'CL-021',
        location: 'South Region - Retail Hub',
        status: 'active',
        updated_at: '2026-02-06 09:12',
    },
];

export default function IntegrationsSettings() {
    const [sheetUrl, setSheetUrl] = useState('');
    const [connecting, setConnecting] = useState(false);
    const [connected, setConnected] = useState(true);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [activeSheet, setActiveSheet] = useState<SheetSummary | null>(null);

    const statusBadge = useMemo(
        () =>
            connected ? (
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                    Connected
                </Badge>
            ) : (
                <Badge variant="secondary">Not connected</Badge>
            ),
        [connected],
    );

    const handleConnect = () => {
        if (!sheetUrl.trim()) return;
        setConnecting(true);
        window.setTimeout(() => {
            setConnecting(false);
            setConnected(true);
            setSheetUrl('');
        }, 800);
    };

    const openDrawer = (sheet: SheetSummary) => {
        setActiveSheet(sheet);
        setDrawerOpen(true);
    };

    return (
        <SettingsLayout>
            <Head title="Integrations" />
            <div className="space-y-6">
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Integrations
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Connect Google Sheets to sync operational data and view
                        live sheet content without leaving the app.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                            Google Sheets
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            {statusBadge}
                            <span className="text-xs text-muted-foreground">
                                {connected
                                    ? 'Last sync 10 minutes ago'
                                    : 'No sheet connected'}
                            </span>
                        </div>

                        <Separator />

                        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
                            <div className="grid gap-2">
                                <Label htmlFor="sheet-url">
                                    Sheet URL or ID
                                </Label>
                                <Input
                                    id="sheet-url"
                                    value={sheetUrl}
                                    onChange={(event) =>
                                        setSheetUrl(event.target.value)
                                    }
                                    placeholder="https://docs.google.com/spreadsheets/d/..."
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    onClick={handleConnect}
                                    disabled={connecting || !sheetUrl.trim()}
                                >
                                    {connecting && (
                                        <Spinner className="mr-2" />
                                    )}
                                    <Link2 className="mr-2 h-4 w-4" />
                                    Connect sheet
                                </Button>
                                {connected && (
                                    <Button
                                        variant="outline"
                                        onClick={() => setConnected(false)}
                                    >
                                        <Unlink className="mr-2 h-4 w-4" />
                                        Disconnect
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="rounded-lg border border-dashed p-4 text-xs text-muted-foreground">
                            Tip: Share the sheet with the service account or
                            workspace email to enable live sync.
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Grid3x3 className="h-4 w-4 text-blue-600" />
                            Connected Sheets
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {sheets.map((sheet) => (
                            <div
                                key={sheet.id}
                                className="flex flex-col gap-2 rounded-lg border p-3 md:flex-row md:items-center md:justify-between"
                            >
                                <div>
                                    <p className="font-medium">
                                        {sheet.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Last sync: {sheet.lastSync}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge
                                        className={
                                            sheet.status === 'connected'
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                                                : 'bg-red-100 text-red-700 hover:bg-red-100'
                                        }
                                    >
                                        {sheet.status}
                                    </Badge>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => openDrawer(sheet)}
                                    >
                                        <Sheet className="mr-2 h-4 w-4" />
                                        View data
                                    </Button>
                                    <Button size="sm" variant="ghost" asChild>
                                        <a
                                            href="https://docs.google.com/spreadsheets"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <ExternalLink className="mr-2 h-4 w-4" />
                                            Open
                                        </a>
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            {drawerOpen && (
                <div className="fixed inset-0 z-50 bg-slate-950/40">
                    <div className="absolute inset-0 flex flex-col bg-white">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Google Sheet
                                </p>
                                <h3 className="text-lg font-semibold">
                                    {activeSheet?.name ?? 'Sheet Data'}
                                </h3>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDrawerOpen(false)}
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        <div className="flex-1 overflow-auto p-6">
                            <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                                <FileSpreadsheet className="h-4 w-4" />
                                Showing live sheet rows.
                            </div>
                            <div className="overflow-hidden rounded-lg border">
                                <table className="min-w-full text-sm">
                                    <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3">
                                                Asset
                                            </th>
                                            <th className="px-4 py-3">
                                                Location
                                            </th>
                                            <th className="px-4 py-3">
                                                Status
                                            </th>
                                            <th className="px-4 py-3">
                                                Updated
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sheetRows.map((row) => (
                                            <tr
                                                key={row.id}
                                                className="border-t"
                                            >
                                                <td className="px-4 py-3 font-medium">
                                                    {row.asset}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {row.location}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge
                                                        className={
                                                            row.status ===
                                                            'active'
                                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-100'
                                                        }
                                                    >
                                                        {row.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {row.updated_at}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </SettingsLayout>
    );
}
