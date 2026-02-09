<?php

namespace App\Http\Controllers;

use App\Http\Requests\Assets\StoreAssetRequest;
use App\Http\Requests\Assets\UpdateAssetRequest;
use App\Models\Asset;
use App\Models\CustomerBranch;
use App\Models\MaintenanceSchedule;
use App\Models\Technician;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssetController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Asset::query()
            ->with(['customerBranch.customer', 'customerBranch.region', 'designatedTechnician'])
            ->orderByDesc('created_at');

        $this->applyAccessScope($query, $request->user());

        $assets = $query->get()->map(fn (Asset $asset) => [
            'id' => $asset->id,
            'customer_id' => $asset->customer_id,
            'customer_branch_id' => $asset->customer_branch_id,
            'customer' => $asset->customerBranch?->customer?->name,
            'branch' => $asset->customerBranch?->name,
            'region' => $asset->customerBranch?->region?->name,
            'cooler_id' => $asset->cooler_id,
            'unit_serial' => $asset->unit_serial,
            'cooler_type' => $asset->cooler_type,
            'section' => $asset->section,
            'water_source' => $asset->water_source,
            'designated_technician_id' => $asset->designated_technician_id,
            'designated_technician' => $asset->designatedTechnician?->name,
            'status' => $asset->status,
        ]);

        return Inertia::render('assets/index', [
            'assets' => $assets,
            'branches' => CustomerBranch::query()
                ->with(['customer:id,name', 'region:id,name'])
                ->orderBy('name')
                ->get()
                ->map(fn (CustomerBranch $branch) => [
                    'id' => $branch->id,
                    'name' => $branch->name,
                    'customer_name' => $branch->customer?->name,
                    'region_name' => $branch->region?->name,
                ]),
            'technicians' => Technician::query()->where('active', true)->orderBy('name')->get(['id', 'name']),
            'statuses' => Asset::statuses(),
            'canManage' => $request->user()?->isAdminOrManager() === true,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ]);
    }

    public function store(StoreAssetRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $branch = CustomerBranch::query()->findOrFail($validated['customer_branch_id']);

        $asset = Asset::query()->create([
            ...$validated,
            'customer_id' => $branch->customer_id,
        ]);

        for ($quarter = 1; $quarter <= 4; $quarter++) {
            MaintenanceSchedule::query()->firstOrCreate(
                [
                    'asset_id' => $asset->id,
                    'year' => now()->year,
                    'quarter' => $quarter,
                ],
                [
                    'assigned_technician_id' => $asset->designated_technician_id,
                    'due_date' => MaintenanceSchedule::dueDateForQuarter(now()->year, $quarter),
                    'status' => MaintenanceSchedule::STATUS_PENDING,
                ],
            );
        }

        return back()->with('success', 'Asset created.');
    }

    public function update(UpdateAssetRequest $request, Asset $asset): RedirectResponse
    {
        $validated = $request->validated();
        $branch = CustomerBranch::query()->findOrFail($validated['customer_branch_id']);
        $previousDesignatedTechnicianId = $asset->designated_technician_id;
        $asset->update([
            ...$validated,
            'customer_id' => $branch->customer_id,
        ]);

        if ($previousDesignatedTechnicianId !== $asset->designated_technician_id) {
            MaintenanceSchedule::query()
                ->where('asset_id', $asset->id)
                ->where('year', '>=', now()->year)
                ->where('status', MaintenanceSchedule::STATUS_PENDING)
                ->where(function (Builder $builder) use ($previousDesignatedTechnicianId): void {
                    $builder
                        ->whereNull('assigned_technician_id')
                        ->orWhere('assigned_technician_id', $previousDesignatedTechnicianId);
                })
                ->update(['assigned_technician_id' => $asset->designated_technician_id]);
        }

        return back()->with('success', 'Asset updated.');
    }

    public function destroy(Request $request, Asset $asset): RedirectResponse
    {
        abort_unless($request->user()?->isAdminOrManager(), 403);

        $asset->delete();

        return back()->with('success', 'Asset deleted.');
    }

    private function applyAccessScope(Builder $query, ?User $user): void
    {
        if ($user?->isAdminOrManager()) {
            return;
        }

        $technicianId = $user?->technician?->id;

        if ($technicianId === null) {
            $query->whereRaw('1 = 0');

            return;
        }

        $query->where(function (Builder $builder) use ($technicianId): void {
            $builder
                ->where('designated_technician_id', $technicianId)
                ->orWhereHas('maintenanceSchedules', fn (Builder $scheduleQuery) => $scheduleQuery->where('assigned_technician_id', $technicianId));
        });
    }
}
