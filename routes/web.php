<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AssetController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\CustomerBranchController;
use App\Http\Controllers\RegionController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\SheetController;
use App\Http\Controllers\TechnicianController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('dashboard', DashboardController::class)->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('regions', [RegionController::class, 'index'])->name('regions.index');
    Route::post('regions', [RegionController::class, 'store'])->name('regions.store');
    Route::patch('regions/{region}', [RegionController::class, 'update'])->name('regions.update');
    Route::delete('regions/{region}', [RegionController::class, 'destroy'])->name('regions.destroy');

    Route::get('customers', [CustomerController::class, 'index'])->name('customers.index');
    Route::post('customers', [CustomerController::class, 'store'])->name('customers.store');
    Route::patch('customers/{customer}', [CustomerController::class, 'update'])->name('customers.update');
    Route::delete('customers/{customer}', [CustomerController::class, 'destroy'])->name('customers.destroy');

    Route::get('customer-branches', [CustomerBranchController::class, 'index'])->name('customer-branches.index');
    Route::post('customer-branches', [CustomerBranchController::class, 'store'])->name('customer-branches.store');
    Route::patch('customer-branches/{customerBranch}', [CustomerBranchController::class, 'update'])->name('customer-branches.update');
    Route::delete('customer-branches/{customerBranch}', [CustomerBranchController::class, 'destroy'])->name('customer-branches.destroy');

    Route::get('technicians', [TechnicianController::class, 'index'])->name('technicians.index');
    Route::post('technicians', [TechnicianController::class, 'store'])->name('technicians.store');
    Route::patch('technicians/{technician}', [TechnicianController::class, 'update'])->name('technicians.update');
    Route::delete('technicians/{technician}', [TechnicianController::class, 'destroy'])->name('technicians.destroy');

    Route::get('assets', [AssetController::class, 'index'])->name('assets.index');
    Route::post('assets', [AssetController::class, 'store'])->name('assets.store');
    Route::patch('assets/{asset}', [AssetController::class, 'update'])->name('assets.update');
    Route::delete('assets/{asset}', [AssetController::class, 'destroy'])->name('assets.destroy');

    Route::get('tasks', [TaskController::class, 'index'])->name('tasks.index');
    Route::patch('tasks/{schedule}/assignment', [TaskController::class, 'updateAssignment'])->name('tasks.assignment.update');
    Route::post('tasks/{schedule}/logs', [TaskController::class, 'storeLog'])->name('tasks.logs.store');

     //sheets
    Route::resource('sheets', SheetController::class);
    Route::get('/sheets/{sheetId}/view', [SheetController::class, 'viewSheetData']);
    
});

require __DIR__.'/settings.php';
