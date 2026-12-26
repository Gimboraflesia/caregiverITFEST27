<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('care_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->unique()->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version')->default(0);
            $table->string('recipient_name', 120);
            $table->unsignedSmallInteger('recipient_age')->nullable();
            $table->json('goals');
            $table->string('updated_by');
            // Dikosongkan lagi setiap ada versi baru.
            $table->string('acknowledged_by')->nullable();
            $table->timestamp('acknowledged_at')->nullable();
            $table->timestamps();
        });

        Schema::create('care_plan_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('care_plan_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version');
            $table->json('goals');
            $table->text('note')->default('');
            $table->string('author_name');
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['care_plan_id', 'version']);
        });

        Schema::create('daily_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->date('report_date');
            $table->string('visit_type', 20)->default('care');
            $table->unsignedSmallInteger('mood');
            $table->text('activities')->default('');
            $table->text('note')->default('');
            $table->string('photo_path')->nullable();
            $table->string('incident_severity', 20)->nullable();
            $table->text('incident_text')->default('');
            $table->timestamps();
            $table->unique(['booking_id', 'report_date']);
        });

        Schema::create('handovers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('from_caregiver_id')->constrained('caregivers')->cascadeOnDelete();
            $table->foreignId('to_caregiver_id')->nullable()->index()->constrained('caregivers')->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('reason');
            foreach (['rhythm', 'works', 'avoid', 'health', 'family', 'open_items'] as $column) {
                $table->text($column)->default('');
            }
            $table->timestamp('acknowledged_at')->nullable();
            $table->timestamps();
        });

        Schema::create('care_contacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name', 120)->default('');
            $table->string('email');
            $table->timestamps();
            $table->unique(['user_id', 'email']);
        });

        Schema::create('feedback', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('caregiver_id')->constrained()->cascadeOnDelete();
            $table->string('author_name');
            foreach (['punctuality', 'communication', 'care', 'compatibility'] as $column) {
                $table->unsignedSmallInteger($column);
            }
            $table->string('accuracy', 20); // seberapa tepat skor kecocokan
            $table->text('comment')->default('');
            $table->boolean('hidden')->default(false);
            $table->timestamps();
        });

        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('reporter_id')->constrained('users')->cascadeOnDelete();
            $table->string('category', 60);
            $table->string('severity', 20);
            $table->text('body');
            $table->string('status', 20)->default('open')->index();
            $table->text('resolution')->default('');
            $table->timestamps();
        });

        Schema::create('safety_checks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('item');
            $table->unique(['user_id', 'item']);
        });

        // Bentuk bawaan Laravel. Isinya jenis + parameter, jadi bisa tampil dalam ID maupun EN.
        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->morphs('notifiable');
            $table->json('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['notifications', 'safety_checks', 'complaints', 'feedback', 'care_contacts', 'handovers', 'daily_reports', 'care_plan_versions', 'care_plans'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
