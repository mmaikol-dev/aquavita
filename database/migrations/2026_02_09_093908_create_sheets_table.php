<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sheets', function (Blueprint $table) {
            $table->id();

            $table->string('sheet_id')->unique();
            $table->string('sheet_name');
            $table->string('shopify_name')->nullable();

            $table->text('access_token')->nullable();

            $table->string('country', 100)->nullable();

            // if storing multiple agents → array/json
            $table->json('cc_agents')->nullable();

            $table->string('sku')->nullable();

            $table->timestamps();

            // helpful indexes
            $table->index('sheet_name');
            $table->index('sku');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sheets');
    }
};
