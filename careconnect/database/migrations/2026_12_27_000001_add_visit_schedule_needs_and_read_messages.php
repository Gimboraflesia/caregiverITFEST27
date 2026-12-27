<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Hanya menambah kolom yang boleh kosong, supaya versi aplikasi sebelumnya tetap berjalan di database yang sama. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('assessments', function (Blueprint $table) {
            $table->string('start_time', 5)->nullable();
            $table->unsignedSmallInteger('weeks')->nullable();
        });
        // Salinan saat dipesan, tidak ikut berubah kalau isian kebutuhannya diganti untuk orang lain.
        Schema::table('bookings', function (Blueprint $table) {
            $table->unsignedSmallInteger('recipient_age')->nullable();
            $table->json('needs')->nullable();
            $table->string('recovery_other')->nullable();
        });
        Schema::table('messages', function (Blueprint $table) {
            $table->timestamp('read_at')->nullable();
        });
        // Pesan lama tidak muncul sebagai pesan baru.
        DB::table('messages')->update(['read_at' => DB::raw('created_at')]);
    }

    public function down(): void
    {
        Schema::table('assessments', fn (Blueprint $table) => $table->dropColumn(['start_time', 'weeks']));
        Schema::table('bookings', fn (Blueprint $table) => $table->dropColumn(['recipient_age', 'needs', 'recovery_other']));
        Schema::table('messages', fn (Blueprint $table) => $table->dropColumn('read_at'));
    }
};
