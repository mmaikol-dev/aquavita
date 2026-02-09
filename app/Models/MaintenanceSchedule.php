<?php

namespace App\Models;

use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class MaintenanceSchedule extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_OVERDUE = 'overdue';

    public const STATUS_SKIPPED = 'skipped';

    protected $fillable = [
        'asset_id',
        'year',
        'quarter',
        'assigned_technician_id',
        'due_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'year' => 'integer',
            'quarter' => 'integer',
        ];
    }

    public static function statuses(): array
    {
        return [
            self::STATUS_PENDING,
            self::STATUS_COMPLETED,
            self::STATUS_OVERDUE,
            self::STATUS_SKIPPED,
        ];
    }

    public static function dueDateForQuarter(int $year, int $quarter): Carbon
    {
        return match ($quarter) {
            1 => Carbon::create($year, 3, 31)->startOfDay(),
            2 => Carbon::create($year, 6, 30)->startOfDay(),
            3 => Carbon::create($year, 9, 30)->startOfDay(),
            4 => Carbon::create($year, 12, 31)->startOfDay(),
            default => throw new \InvalidArgumentException('Quarter must be between 1 and 4.'),
        };
    }

    public static function quarterForDate(CarbonInterface $date): int
    {
        return (int) ceil($date->month / 3);
    }

    public function displayStatus(): string
    {
        if ($this->status === self::STATUS_PENDING && $this->due_date !== null && $this->due_date->isPast()) {
            return self::STATUS_OVERDUE;
        }

        return $this->status;
    }

    public function asset(): BelongsTo
    {
        return $this->belongsTo(Asset::class);
    }

    public function assignedTechnician(): BelongsTo
    {
        return $this->belongsTo(Technician::class, 'assigned_technician_id');
    }

    public function maintenanceLog(): HasOne
    {
        return $this->hasOne(MaintenanceLog::class, 'schedule_id');
    }
}
