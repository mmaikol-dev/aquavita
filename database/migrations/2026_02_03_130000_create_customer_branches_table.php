<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('customer_branches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('region_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->text('address')->nullable();
            $table->timestamps();

            $table->index(['customer_id', 'name']);
        });

        Schema::table('assets', function (Blueprint $table) {
            $table->foreignId('customer_branch_id')->nullable()->after('customer_id')->constrained('customer_branches')->nullOnDelete();
        });

        $customers = DB::table('customers')->select(['id', 'name', 'region_id', 'phone', 'email', 'address'])->get();

        $branchIds = [];

        foreach ($customers as $customer) {
            $branchId = DB::table('customer_branches')->insertGetId([
                'customer_id' => $customer->id,
                'region_id' => $customer->region_id,
                'name' => 'Main Branch',
                'phone' => $customer->phone,
                'email' => $customer->email,
                'address' => $customer->address,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $branchIds[$customer->id] = $branchId;
        }

        if ($branchIds !== []) {
            foreach ($branchIds as $customerId => $branchId) {
                DB::table('assets')->where('customer_id', $customerId)->update(['customer_branch_id' => $branchId]);
            }
        }

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('assets', function (Blueprint $table) {
            $table->dropConstrainedForeignId('customer_branch_id');
        });

        Schema::dropIfExists('customer_branches');
    }
};
