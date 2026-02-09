<?php

namespace App\Http\Controllers;

use App\Http\Requests\Regions\StoreRegionRequest;
use App\Http\Requests\Regions\UpdateRegionRequest;
use App\Models\Region;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RegionController extends Controller
{
    public function index(Request $request): Response
    {
        $regions = Region::query()
            ->withCount(['customers', 'technicians'])
            ->orderBy('name')
            ->get()
            ->map(fn (Region $region) => [
                'id' => $region->id,
                'name' => $region->name,
                'customers_count' => $region->customers_count,
                'technicians_count' => $region->technicians_count,
                'created_at' => $region->created_at?->toDateString(),
            ]);

        return Inertia::render('regions/index', [
            'regions' => $regions,
            'canManage' => $request->user()?->isAdminOrManager() === true,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ]);
    }

    public function store(StoreRegionRequest $request): RedirectResponse
    {
        Region::query()->create($request->validated());

        return back()->with('success', 'Region created.');
    }

    public function update(UpdateRegionRequest $request, Region $region): RedirectResponse
    {
        $region->update($request->validated());

        return back()->with('success', 'Region updated.');
    }

    public function destroy(Request $request, Region $region): RedirectResponse
    {
        abort_unless($request->user()?->isAdminOrManager(), 403);

        if ($region->customers()->exists() || $region->technicians()->exists()) {
            return back()->with('error', 'Cannot delete a region with linked customers or technicians.');
        }

        $region->delete();

        return back()->with('success', 'Region deleted.');
    }
}
