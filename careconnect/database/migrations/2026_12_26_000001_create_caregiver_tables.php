<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('needs', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('name_en');
            $table->string('name_id');
            $table->string('icon', 40)->default('heart');
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('name_en');
            $table->string('name_id');
            $table->string('blurb_en')->default('');
            $table->string('blurb_id')->default('');
            $table->string('icon', 40)->default('heart');
            $table->boolean('active')->default(true);
        });

        Schema::create('category_need', function (Blueprint $table) {
            $table->string('category_id', 40);
            $table->string('need_id', 40);
            $table->unsignedSmallInteger('position')->default(0);
            $table->primary(['category_id', 'need_id']);
            $table->foreign('category_id')->references('id')->on('categories')->cascadeOnDelete();
            $table->foreign('need_id')->references('id')->on('needs')->cascadeOnDelete();
        });

        Schema::create('caregivers', function (Blueprint $table) {
            $table->id();
            // Kosong untuk pendamping fiktif bawaan demo.
            $table->foreignId('user_id')->nullable()->unique()->constrained()->cascadeOnDelete();
            $table->string('display_name');
            $table->string('photo_url')->default('');
            $table->string('headline', 110)->default('');
            $table->text('bio')->default('');
            $table->unsignedInteger('rate');
            $table->unsignedSmallInteger('years_exp')->default(0);
            $table->json('languages');
            $table->json('availability'); // {"mon": ["morning", "evening"]}
            // Paspor pendamping
            $table->text('style')->default('');
            $table->text('communication')->default('');
            $table->json('routine');
            $table->json('boundaries');
            $table->json('certs');
            $table->json('refs');
            // Pendaftaran
            $table->string('application_status', 20)->default('pending')->index();
            $table->text('application_note')->default('');
            $table->timestamp('submitted_at')->useCurrent();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamp('suspended_at')->nullable();
            // Nilai awal data demo. Ulasan baru ditambahkan di Caregiver::rating().
            $table->decimal('base_rating', 2, 1)->default(0);
            $table->unsignedInteger('base_reviews')->default(0);
            $table->unsignedSmallInteger('base_accuracy')->default(0);
            $table->timestamps();
        });

        foreach (['category' => 'categories', 'need' => 'needs', 'area' => 'areas'] as $name => $parent) {
            Schema::create($name === 'area' ? 'area_caregiver' : "caregiver_{$name}", function (Blueprint $table) use ($name, $parent) {
                $table->foreignId('caregiver_id')->constrained()->cascadeOnDelete();
                $table->string("{$name}_id", 40)->index();
                $table->primary(['caregiver_id', "{$name}_id"]);
                $table->foreign("{$name}_id")->references('id')->on($parent)->cascadeOnDelete();
            });
        }

        Schema::create('caregiver_checks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('caregiver_id')->constrained()->cascadeOnDelete();
            $table->string('kind', 20);
            $table->string('status', 20)->default('none');
            $table->timestamps();
            $table->unique(['caregiver_id', 'kind']);
        });
    }

    public function down(): void
    {
        foreach (['caregiver_checks', 'area_caregiver', 'caregiver_need', 'caregiver_category', 'caregivers', 'category_need', 'categories', 'needs'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
