<?php

namespace App\Http\Controllers;

use App\Http\Requests\Technicians\StoreTechnicianRequest;
use App\Http\Requests\Technicians\UpdateTechnicianRequest;
use App\Models\Region;
use App\Models\Technician;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class TechnicianController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Technician::query()
            ->with(['user', 'region'])
            ->withCount(['assignedSchedules', 'maintenanceLogs'])
            ->orderBy('name');

        if (! $request->user()?->isAdminOrManager()) {
            $query->where('user_id', $request->user()?->id);
        }

        $technicians = $query->get()->map(fn (Technician $technician) => [
            'id' => $technician->id,
            'name' => $technician->name,
            'email' => $technician->user?->email,
            'phone' => $technician->phone,
            'region_id' => $technician->region_id,
            'region' => $technician->region?->name,
            'active' => $technician->active,
            'assigned_schedules_count' => $technician->assigned_schedules_count,
            'maintenance_logs_count' => $technician->maintenance_logs_count,
        ]);

        return Inertia::render('technicians/index', [
            'technicians' => $technicians,
            'regions' => Region::query()->orderBy('name')->get(['id', 'name']),
            'canManage' => $request->user()?->isAdminOrManager() === true,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ]);
    }

    public function store(StoreTechnicianRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => User::ROLE_TECHNICIAN,
        ]);

        Technician::query()->create([
            'user_id' => $user->id,
            'name' => $validated['name'],
            'phone' => $validated['phone'] ?? null,
            'region_id' => $validated['region_id'] ?? null,
            'active' => (bool) ($validated['active'] ?? true),
        ]);

        return back()->with('success', 'Technician created.');
    }

    public function update(UpdateTechnicianRequest $request, Technician $technician): RedirectResponse
    {
        $validated = $request->validated();

        $technician->update([
            'name' => $validated['name'],
            'phone' => $validated['phone'] ?? null,
            'region_id' => $validated['region_id'] ?? null,
            'active' => (bool) ($validated['active'] ?? false),
        ]);

        $userData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
        ];

        if (filled($validated['password'] ?? null)) {
            $userData['password'] = Hash::make($validated['password']);
        }

        $technician->user?->update($userData);

        return back()->with('success', 'Technician updated.');
    }

    public function destroy(Request $request, Technician $technician): RedirectResponse
    {
        abort_unless($request->user()?->isAdminOrManager(), 403);

        if ($technician->maintenanceLogs()->exists()) {
            return back()->with('error', 'Cannot delete technician with existing maintenance logs.');
        }

        $user = $technician->user;
        $technician->delete();

        if ($user !== null) {
            $user->update(['role' => User::ROLE_VIEWER]);
        }

        return back()->with('success', 'Technician removed.');
    }
}
