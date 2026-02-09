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
        Schema::create('maintenance_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('asset_id')->constrained()->cascadeOnDelete();
            $table->foreignId('schedule_id')->nullable()->constrained('maintenance_schedules')->cascadeOnDelete();
            $table->date('service_date');
            $table->foreignId('technician_id')->constrained()->cascadeOnDelete();
            $table->string('result_status')->default('completed');
            $table->text('remarks')->nullable();
            $table->text('issues_found')->nullable();
            $table->text('actions_taken')->nullable();
            $table->text('next_recommendation')->nullable();
            $table->timestamps();

            $table->index('service_date');
            $table->index('result_status');
            $table->unique('schedule_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('maintenance_logs');
    }
};
