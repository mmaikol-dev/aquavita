<?php

namespace App\Http\Controllers;

use App\Http\Requests\CustomerBranches\StoreCustomerBranchRequest;
use App\Http\Requests\CustomerBranches\UpdateCustomerBranchRequest;
use App\Models\Customer;
use App\Models\CustomerBranch;
use App\Models\Region;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerBranchController extends Controller
{
    public function index(Request $request): Response
    {
        $branches = CustomerBranch::query()
            ->with(['customer', 'region'])
            ->withCount('assets')
            ->orderBy('name')
            ->get()
            ->map(fn (CustomerBranch $branch) => [
                'id' => $branch->id,
                'customer_id' => $branch->customer_id,
                'customer' => $branch->customer?->name,
                'name' => $branch->name,
                'region_id' => $branch->region_id,
                'region' => $branch->region?->name,
                'phone' => $branch->phone,
                'email' => $branch->email,
                'address' => $branch->address,
                'assets_count' => $branch->assets_count,
            ]);

        return Inertia::render('customer-branches/index', [
            'branches' => $branches,
            'customers' => Customer::query()->orderBy('name')->get(['id', 'name']),
            'regions' => Region::query()->orderBy('name')->get(['id', 'name']),
            'canManage' => $request->user()?->isAdminOrManager() === true,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ]);
    }

    public function store(StoreCustomerBranchRequest $request): RedirectResponse
    {
        CustomerBranch::query()->create($request->validated());

        return back()->with('success', 'Branch created.');
    }

    public function update(UpdateCustomerBranchRequest $request, CustomerBranch $customerBranch): RedirectResponse
    {
        $customerBranch->update($request->validated());

        return back()->with('success', 'Branch updated.');
    }

    public function destroy(Request $request, CustomerBranch $customerBranch): RedirectResponse
    {
        abort_unless($request->user()?->isAdminOrManager(), 403);

        if ($customerBranch->assets()->exists()) {
            return back()->with('error', 'Cannot delete branch with linked assets.');
        }

        $customerBranch->delete();

        return back()->with('success', 'Branch deleted.');
    }
}
