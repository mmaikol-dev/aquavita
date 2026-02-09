<?php

namespace App\Http\Requests\Tasks;

use App\Models\MaintenanceLog;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMaintenanceLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'service_date' => ['required', 'date'],
            'technician_id' => ['nullable', 'exists:technicians,id'],
            'result_status' => ['required', Rule::in(MaintenanceLog::resultStatuses())],
            'remarks' => ['nullable', 'string'],
            'issues_found' => ['nullable', 'string'],
            'actions_taken' => ['nullable', 'string'],
            'next_recommendation' => ['nullable', 'string'],
        ];
    }
}
