<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\MaintenanceSchedule;
use App\Models\Region;
use App\Models\Technician;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $year = (int) $request->integer('year', now()->year);
        $quarter = (int) $request->integer('quarter', MaintenanceSchedule::quarterForDate(now()));
        $regionId = $request->integer('region_id');
        $technicianId = $request->integer('technician_id');

        $query = MaintenanceSchedule::query()
            ->with(['asset.customerBranch.region', 'asset.customerBranch.customer', 'assignedTechnician'])
            ->where('year', $year)
            ->where('quarter', $quarter);

        $this->applyAccessScope($query, $user);

        if ($regionId > 0) {
            $query->whereHas('asset.customerBranch', fn (Builder $builder) => $builder->where('region_id', $regionId));
        }

        if ($technicianId > 0) {
            $query->where('assigned_technician_id', $technicianId);
        }

        $schedules = $query->get();

        $completed = $schedules->where('status', MaintenanceSchedule::STATUS_COMPLETED)->count();
        $overdue = $schedules->filter(fn (MaintenanceSchedule $schedule) => $schedule->displayStatus() === MaintenanceSchedule::STATUS_OVERDUE)->count();
        $pending = $schedules->filter(fn (MaintenanceSchedule $schedule) => $schedule->displayStatus() === MaintenanceSchedule::STATUS_PENDING)->count();

        $totalTracked = max(1, $schedules->count());

        $assetQuery = Asset::query()->where('status', Asset::STATUS_ACTIVE);
        $this->applyAssetAccessScope($assetQuery, $user);

        if ($regionId > 0) {
            $assetQuery->whereHas('customerBranch', fn (Builder $builder) => $builder->where('region_id', $regionId));
        }

        if ($technicianId > 0) {
            $assetQuery->where('designated_technician_id', $technicianId);
        }

        $attentionItems = $schedules
            ->filter(fn (MaintenanceSchedule $schedule) => in_array($schedule->displayStatus(), [MaintenanceSchedule::STATUS_PENDING, MaintenanceSchedule::STATUS_OVERDUE], true))
            ->sortBy('due_date')
            ->take(12)
            ->values()
            ->map(fn (MaintenanceSchedule $schedule) => [
                'id' => $schedule->id,
                'customer' => $schedule->asset->customerBranch?->customer?->name ?? $schedule->asset->customer?->name,
                'asset' => $schedule->asset->cooler_id,
                'technician' => $schedule->assignedTechnician?->name,
                'due_date' => $schedule->due_date?->toDateString(),
                'status' => $schedule->displayStatus(),
            ]);

        return Inertia::render('dashboard', [
            'kpis' => [
                'total_assets' => $assetQuery->count(),
                'completed' => $completed,
                'pending' => $pending,
                'overdue' => $overdue,
                'completion_rate' => round(($completed / $totalTracked) * 100, 1),
            ],
            'attention_tasks' => $attentionItems,
            'filters' => [
                'year' => $year,
                'quarter' => $quarter,
                'region_id' => $regionId ?: null,
                'technician_id' => $technicianId ?: null,
            ],
            'years' => range(now()->year - 1, now()->year + 1),
            'quarters' => [1, 2, 3, 4],
            'regions' => Region::query()->orderBy('name')->get(['id', 'name']),
            'technicians' => Technician::query()->where('active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    private function applyAccessScope(Builder $query, User $user): void
    {
        if ($user->isAdminOrManager()) {
            return;
        }

        $technicianId = $user->technician?->id;

        if ($technicianId === null) {
            $query->whereRaw('1 = 0');

            return;
        }

        $query->where('assigned_technician_id', $technicianId);
    }

    private function applyAssetAccessScope(Builder $query, User $user): void
    {
        if ($user->isAdminOrManager()) {
            return;
        }

        $technicianId = $user->technician?->id;

        if ($technicianId === null) {
            $query->whereRaw('1 = 0');

            return;
        }

        $query->where('designated_technician_id', $technicianId);
    }
}
