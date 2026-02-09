<?php

namespace App\Http\Requests\Assets;

use App\Models\Asset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdminOrManager() === true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Asset $asset */
        $asset = $this->route('asset');

        return [
            'customer_branch_id' => ['required', 'exists:customer_branches,id'],
            'cooler_id' => ['required', 'string', 'max:255'],
            'unit_serial' => ['nullable', 'string', 'max:255', Rule::unique('assets', 'unit_serial')->ignore($asset->id)],
            'cooler_type' => ['nullable', 'string', 'max:255'],
            'section' => ['nullable', 'string', 'max:255'],
            'water_source' => ['nullable', 'string', 'max:255'],
            'designated_technician_id' => ['nullable', 'exists:technicians,id'],
            'status' => ['required', Rule::in(Asset::statuses())],
        ];
    }
}
