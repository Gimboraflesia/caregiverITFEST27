<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('category_id', 40);
            $table->foreign('category_id')->references('id')->on('categories');
            $table->string('recipient_name', 120);
            $table->unsignedSmallInteger('recipient_age')->nullable();
            $table->string('relation', 40)->default('Parent');
            $table->json('needs');
            $table->string('recovery_other')->default('');
            $table->json('days');
            $table->json('shifts');
            $table->unsignedSmallInteger('hours')->default(4);
            $table->date('start_date')->nullable();
            $table->string('area_id', 40)->nullable();
            $table->foreign('area_id')->references('id')->on('areas')->nullOnDelete();
            $table->unsignedInteger('budget_max')->default(0); // 0 = tanpa batas
            $table->text('notes')->default('');
            $table->timestamps();
        });

        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seeker_id')->constrained('users');
            $table->string('seeker_name');
            $table->string('seeker_phone', 30);
            $table->text('address');
            $table->foreignId('caregiver_id')->constrained();
            $table->string('category_id', 40);
            $table->foreign('category_id')->references('id')->on('categories');
            $table->string('recipient_name', 120);
            $table->date('start_date');
            $table->json('days');
            $table->string('shift', 20);
            $table->string('start_time', 5);
            $table->unsignedSmallInteger('hours');
            $table->unsignedSmallInteger('weeks');
            $table->string('area_id', 40)->nullable();
            $table->foreign('area_id')->references('id')->on('areas')->nullOnDelete();
            $table->text('notes')->default('');
            $table->unsignedInteger('rate'); // tarif saat dipesan, tidak ikut berubah
            $table->unsignedBigInteger('est_cost');
            $table->string('status', 20)->default('pending');
            $table->timestamps();
            $table->index(['seeker_id', 'status']);
            $table->index(['caregiver_id', 'status']);
        });

        Schema::create('booking_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('status', 20);
            $table->string('actor_name');
            $table->text('note')->default('');
            $table->timestamp('created_at')->useCurrent();
        });

        // Simulasi. Data rekening atau kartu tidak pernah disimpan.
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('status', 20)->default('unpaid');
            $table->string('method', 20)->nullable();
            $table->string('reference', 40)->nullable();
            $table->timestamp('recorded_at')->nullable();
            $table->timestamp('paid_at')->nullable();
        });

        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
            $table->text('body');
            $table->timestamp('created_at')->useCurrent();
            $table->index(['booking_id', 'id']);
        });
    }

    public function down(): void
    {
        foreach (['messages', 'payments', 'booking_events', 'bookings', 'assessments'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
