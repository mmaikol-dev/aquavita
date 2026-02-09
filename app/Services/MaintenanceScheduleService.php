<?php

namespace App\Services;

use App\Models\Asset;
use App\Models\MaintenanceSchedule;
use Illuminate\Database\Eloquent\Builder;

class MaintenanceScheduleService
{
    public function ensureYear(Builder $assetQuery, int $year): void
    {
        $assetQuery
            ->select(['id', 'designated_technician_id'])
            ->chunkById(200, function ($assets) use ($year): void {
                foreach ($assets as $asset) {
                    for ($quarter = 1; $quarter <= 4; $quarter++) {
                        MaintenanceSchedule::query()->firstOrCreate(
                            [
                                'asset_id' => $asset->id,
                                'year' => $year,
                                'quarter' => $quarter,
                            ],
                            [
                                'assigned_technician_id' => $asset->designated_technician_id,
                                'due_date' => MaintenanceSchedule::dueDateForQuarter($year, $quarter),
                                'status' => MaintenanceSchedule::STATUS_PENDING,
                            ],
                        );
                    }
                }
            });
    }

    public function baseAssetQuery(): Builder
    {
        return Asset::query()->where('status', Asset::STATUS_ACTIVE);
    }
}
