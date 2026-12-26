<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use PDO;
use PDOException;

/**
 * Menyalakan blok DB_* Supabase di .env, lalu memasang tabel dan data awal.
 * Kata sandi diketik pemilik project dan hanya disimpan di .env.
 */
class ConnectSupabase extends Command
{
    protected $signature = 'supabase:connect';

    protected $description = 'Sambungkan aplikasi ke database Supabase dan pasang tabelnya';

    public function handle(): int
    {
        $path = $this->laravel->environmentFilePath();
        $env = File::get($path);
        $password = (string) $this->secret('Kata sandi database Supabase (tidak terlihat saat diketik, lalu Enter)');
        if ($password === '') {
            $this->warn('Kata sandi kosong, .env tidak diubah.');

            return self::FAILURE;
        }

        // Baris "# DB_..." di .env sudah berisi alamat Supabase, tinggal diaktifkan.
        $quoted = str_contains($password, "'") ? '"'.addcslashes($password, '\\"$').'"' : "'{$password}'";
        $new = (string) preg_replace('/^DB_CONNECTION=sqlite\R/m', '', $env);
        $new = (string) preg_replace('/^# (DB_[A-Z]+=)/m', '$1', $new);
        $new = (string) preg_replace_callback('/^DB_PASSWORD=.*$/m', fn (): string => "DB_PASSWORD={$quoted}", $new);

        preg_match_all('/^DB_(HOST|PORT|DATABASE|USERNAME|SSLMODE)=([^\r\n]*)/m', $new, $found);
        $db = array_combine($found[1], $found[2]);
        if (count($db) !== 5 || $db['HOST'] === '' || ! str_contains($new, 'DB_PASSWORD=')) {
            $this->error('Blok DB_* di .env belum lengkap. Samakan dengan .env.example.');

            return self::FAILURE;
        }

        try {
            $pdo = new PDO("pgsql:host={$db['HOST']};port={$db['PORT']};dbname={$db['DATABASE']};sslmode={$db['SSLMODE']};connect_timeout=15", $db['USERNAME'], $password);
        } catch (PDOException $e) {
            $this->error('Belum bisa tersambung, .env tidak diubah.');
            $this->line($e->getMessage());

            return self::FAILURE;
        }
        $pdo->exec('create schema if not exists careconnect');
        $pdo = null;

        File::put($path, $new);
        $this->info('Tersambung. Memasang tabel...');
        $done = $this->artisan('migrate', '--force') && $this->artisan('db:seed', '--force');
        if (! $done) {
            File::put($path, $env);
            $this->error('Pemasangan gagal, .env dikembalikan ke semula.');

            return self::FAILURE;
        }
        $this->info('Database Supabase siap.');

        return self::SUCCESS;
    }

    /** Proses baru, supaya .env yang baru ikut terbaca. */
    private function artisan(string ...$arguments): bool
    {
        // Nilai lama yang diwariskan proses ini akan mengalahkan isi .env.
        $old = array_fill_keys(['DB_CONNECTION', 'DB_HOST', 'DB_PORT', 'DB_DATABASE', 'DB_USERNAME', 'DB_PASSWORD', 'DB_SSLMODE', 'DB_SCHEMA'], false);

        return Process::path(base_path())->env($old)->timeout(300)
            ->run([PHP_BINARY, 'artisan', ...$arguments, '--no-interaction', '--env='.$this->laravel->environment()], fn (string $type, string $output) => $this->output->write($output))
            ->successful();
    }
}
