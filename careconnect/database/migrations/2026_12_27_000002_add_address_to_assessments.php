<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Hanya menambah kolom yang boleh kosong, supaya versi aplikasi sebelumnya tetap berjalan di database yang sama. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('assessments', fn (Blueprint $table) => $table->text('address')->nullable());
    }

    public function down(): void
    {
        Schema::table('assessments', fn (Blueprint $table) => $table->dropColumn('address'));
    }
};
