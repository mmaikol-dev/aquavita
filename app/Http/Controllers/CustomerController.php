<?php

namespace App\Http\Controllers;

use App\Http\Requests\Customers\StoreCustomerRequest;
use App\Http\Requests\Customers\UpdateCustomerRequest;
use App\Models\Customer;
use App\Models\Region;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Customer::query()
            ->with(['region'])
            ->withCount('assets')
            ->orderBy('name');

        $this->applyAccessScope($query, $request->user());

        $customers = $query->get()->map(fn (Customer $customer) => [
            'id' => $customer->id,
            'customer_code' => $customer->customer_code,
            'name' => $customer->name,
            'region_id' => $customer->region_id,
            'region' => $customer->region?->name,
            'phone' => $customer->phone,
            'email' => $customer->email,
            'address' => $customer->address,
            'assets_count' => $customer->assets_count,
        ]);

        return Inertia::render('customers/index', [
            'customers' => $customers,
            'regions' => Region::query()->orderBy('name')->get(['id', 'name']),
            'canManage' => $request->user()?->isAdminOrManager() === true,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ]);
    }

    public function store(StoreCustomerRequest $request): RedirectResponse
    {
        Customer::query()->create($request->validated());

        return back()->with('success', 'Customer created.');
    }

    public function update(UpdateCustomerRequest $request, Customer $customer): RedirectResponse
    {
        $customer->update($request->validated());

        return back()->with('success', 'Customer updated.');
    }

    public function destroy(Request $request, Customer $customer): RedirectResponse
    {
        abort_unless($request->user()?->isAdminOrManager(), 403);

        $customer->delete();

        return back()->with('success', 'Customer deleted.');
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

        $query->whereHas('assets', function (Builder $builder) use ($technicianId): void {
            $builder
                ->where('designated_technician_id', $technicianId)
                ->orWhereHas('maintenanceSchedules', fn (Builder $scheduleQuery) => $scheduleQuery->where('assigned_technician_id', $technicianId));
        });
    }
}
