<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('assets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->string('cooler_id');
            $table->string('unit_serial')->nullable()->unique();
            $table->string('cooler_type')->nullable();
            $table->string('section')->nullable();
            $table->string('water_source')->nullable();
            $table->foreignId('designated_technician_id')->nullable()->constrained('technicians')->nullOnDelete();
            $table->string('status')->default('active');
            $table->timestamps();

            $table->index('cooler_id');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assets');
    }
};
