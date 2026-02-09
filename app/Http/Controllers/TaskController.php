<?php

namespace App\Http\Controllers;

use App\Http\Requests\Tasks\StoreMaintenanceLogRequest;
use App\Http\Requests\Tasks\UpdateScheduleAssignmentRequest;
use App\Models\Asset;
use App\Models\MaintenanceLog;
use App\Models\MaintenanceSchedule;
use App\Models\Region;
use App\Models\Technician;
use App\Models\User;
use App\Services\MaintenanceScheduleService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    public function index(Request $request, MaintenanceScheduleService $scheduleService): Response
    {
        $year = (int) $request->integer('year', now()->year);
        $quarter = $request->filled('quarter') ? (int) $request->input('quarter') : null;
        $status = $request->string('status')->toString();
        $regionId = $request->integer('region_id');
        $technicianId = $request->integer('technician_id');

        $visibleAssets = $this->visibleAssetQuery($request->user());
        $scheduleService->ensureYear(clone $visibleAssets, $year);

        $query = MaintenanceSchedule::query()
            ->with([
                'asset.customerBranch.region',
                'asset.customerBranch.customer',
                'asset.designatedTechnician',
                'assignedTechnician',
                'maintenanceLog',
            ])
            ->where('year', $year)
            ->when($quarter !== null, fn (Builder $builder) => $builder->where('quarter', $quarter));

        $this->applyAccessScope($query, $request->user());
        $this->applyFilters($query, [
            'status' => $status,
            'region_id' => $regionId,
            'technician_id' => $technicianId,
        ]);

        $schedules = $query
            ->orderBy('due_date')
            ->orderBy('quarter')
            ->paginate(20)
            ->through(fn (MaintenanceSchedule $schedule) => [
                'id' => $schedule->id,
                'year' => $schedule->year,
                'quarter' => $schedule->quarter,
                'quarter_label' => 'Q'.$schedule->quarter,
                'customer' => $schedule->asset->customerBranch?->customer?->name ?? $schedule->asset->customer?->name,
                'asset' => [
                    'id' => $schedule->asset->id,
                    'cooler_id' => $schedule->asset->cooler_id,
                    'unit_serial' => $schedule->asset->unit_serial,
                    'section' => $schedule->asset->section,
                ],
                'region' => $schedule->asset->customerBranch?->region?->name ?? $schedule->asset->customer?->region?->name,
                'assigned_technician_id' => $schedule->assigned_technician_id,
                'technician' => $schedule->assignedTechnician?->name,
                'due_date' => $schedule->due_date?->toDateString(),
                'status' => $schedule->displayStatus(),
                'updated_at' => $schedule->updated_at?->toDateTimeString(),
                'log' => $schedule->maintenanceLog === null ? null : [
                    'service_date' => $schedule->maintenanceLog->service_date?->toDateString(),
                    'result_status' => $schedule->maintenanceLog->result_status,
                    'remarks' => $schedule->maintenanceLog->remarks,
                ],
            ]);

        return Inertia::render('tasks/index', [
            'tasks' => $schedules,
            'statuses' => MaintenanceSchedule::statuses(),
            'quarters' => [1, 2, 3, 4],
            'years' => range(now()->year - 1, now()->year + 1),
            'filters' => [
                'year' => $year,
                'quarter' => $quarter,
                'status' => $status !== '' ? $status : null,
                'region_id' => $regionId ?: null,
                'technician_id' => $technicianId ?: null,
            ],
            'technicians' => Technician::query()
                ->where('active', true)
                ->orderBy('name')
                ->get(['id', 'name']),
            'regions' => Region::query()->orderBy('name')->get(['id', 'name']),
            'result_statuses' => MaintenanceLog::resultStatuses(),
            'canManage' => $request->user()->isAdminOrManager(),
            'today' => now()->toDateString(),
            'flash' => [
                'success' => $request->session()->get('success'),
            ],
        ]);
    }

    public function updateAssignment(UpdateScheduleAssignmentRequest $request, MaintenanceSchedule $schedule): RedirectResponse
    {
        $schedule->update($request->validated());

        return back()->with('success', 'Schedule updated.');
    }

    public function storeLog(StoreMaintenanceLogRequest $request, MaintenanceSchedule $schedule): RedirectResponse
    {
        $user = $request->user();

        $this->ensureUserCanAccessSchedule($user, $schedule);

        if (! $user->isAdminOrManager() && $schedule->assigned_technician_id !== $user->technician?->id) {
            abort(403);
        }

        $validated = $request->validated();

        $technicianId = $user->isAdminOrManager()
            ? ($validated['technician_id'] ?? $schedule->assigned_technician_id)
            : $user->technician?->id;

        if ($technicianId === null) {
            return back()->with('success', 'Cannot save log because the schedule has no assigned technician.');
        }

        MaintenanceLog::query()->updateOrCreate(
            ['schedule_id' => $schedule->id],
            [
                'asset_id' => $schedule->asset_id,
                'schedule_id' => $schedule->id,
                'service_date' => $validated['service_date'],
                'technician_id' => $technicianId,
                'result_status' => $validated['result_status'],
                'remarks' => $validated['remarks'] ?? null,
                'issues_found' => $validated['issues_found'] ?? null,
                'actions_taken' => $validated['actions_taken'] ?? null,
                'next_recommendation' => $validated['next_recommendation'] ?? null,
            ],
        );

        $status = $validated['result_status'] === MaintenanceLog::RESULT_COMPLETED
            ? MaintenanceSchedule::STATUS_COMPLETED
            : ($schedule->due_date?->isPast() ? MaintenanceSchedule::STATUS_OVERDUE : MaintenanceSchedule::STATUS_PENDING);

        $schedule->update(['status' => $status]);

        return back()->with('success', 'Maintenance log saved.');
    }

    private function visibleAssetQuery(User $user): Builder
    {
        $query = Asset::query()->where('status', Asset::STATUS_ACTIVE);

        if ($user->isAdminOrManager()) {
            return $query;
        }

        $technicianId = $user->technician?->id;

        if ($technicianId === null) {
            return $query->whereRaw('1 = 0');
        }

        return $query->where(function (Builder $builder) use ($technicianId): void {
            $builder
                ->where('designated_technician_id', $technicianId)
                ->orWhereHas('maintenanceSchedules', fn (Builder $scheduleBuilder) => $scheduleBuilder->where('assigned_technician_id', $technicianId));
        });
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

    /**
     * @param  array{status:string,region_id:int,technician_id:int}  $filters
     */
    private function applyFilters(Builder $query, array $filters): void
    {
        if ($filters['status'] !== '') {
            if ($filters['status'] === MaintenanceSchedule::STATUS_OVERDUE) {
                $query->where(function (Builder $builder): void {
                    $builder
                        ->where('status', MaintenanceSchedule::STATUS_OVERDUE)
                        ->orWhere(function (Builder $pending): void {
                            $pending
                                ->where('status', MaintenanceSchedule::STATUS_PENDING)
                                ->whereDate('due_date', '<', now()->toDateString());
                        });
                });
            } elseif ($filters['status'] === MaintenanceSchedule::STATUS_PENDING) {
                $query->where('status', MaintenanceSchedule::STATUS_PENDING)
                    ->whereDate('due_date', '>=', now()->toDateString());
            } else {
                $query->where('status', $filters['status']);
            }
        }

        if ($filters['technician_id'] > 0) {
            $query->where('assigned_technician_id', $filters['technician_id']);
        }

        if ($filters['region_id'] > 0) {
            $query->whereHas('asset.customerBranch', fn (Builder $builder) => $builder->where('region_id', $filters['region_id']));
        }
    }

    private function ensureUserCanAccessSchedule(User $user, MaintenanceSchedule $schedule): void
    {
        if ($user->isAdminOrManager()) {
            return;
        }

        if ($schedule->assigned_technician_id !== $user->technician?->id) {
            abort(403);
        }
    }
}
