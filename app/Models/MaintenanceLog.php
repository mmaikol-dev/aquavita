<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaintenanceLog extends Model
{
    public const RESULT_COMPLETED = 'completed';

    public const RESULT_NOT_DONE = 'not_done';

    public const RESULT_PARTIAL = 'partial';

    protected $fillable = [
        'asset_id',
        'schedule_id',
        'service_date',
        'technician_id',
        'result_status',
        'remarks',
        'issues_found',
        'actions_taken',
        'next_recommendation',
    ];

    protected function casts(): array
    {
        return [
            'service_date' => 'date',
        ];
    }

    public static function resultStatuses(): array
    {
        return [
            self::RESULT_COMPLETED,
            self::RESULT_NOT_DONE,
            self::RESULT_PARTIAL,
        ];
    }

    public function asset(): BelongsTo
    {
        return $this->belongsTo(Asset::class);
    }

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(MaintenanceSchedule::class, 'schedule_id');
    }

    public function technician(): BelongsTo
    {
        return $this->belongsTo(Technician::class);
    }
}
