// Membandingkan logika baru dengan hasil prototipe JS lama yang dibekukan di
// tests/js/data/prototype-scores.json. Kode lamanya ada di riwayat git (76b0a98, folder js/).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { test } from 'node:test';
import {
    estimateCost,
    nextStatuses,
    todayInJakarta,
} from '../../resources/js/lib/booking.ts';
import { scoreMatch } from '../../resources/js/lib/matching.ts';

const old = JSON.parse(
    fs.readFileSync(
        new URL('./data/prototype-scores.json', import.meta.url),
        'utf8',
    ),
);

void test('skor sama dengan versi lama untuk 20.000 kombinasi', () => {
    // Urutan acaknya harus tetap: sha256 mencakup seluruh 20.000 hasil lama.
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const some = (a: string[]) => a.filter(() => rnd() < 0.4);
    const one = (a: string[]) => a[Math.floor(rnd() * a.length)]!;
    const { options, caregivers, samples } = old;
    const hash = createHash('sha256'),
        bands = new Set<string>();
    for (let i = 0; i < 20000; i++) {
        const now = scoreMatch(caregivers[i % caregivers.length], {
            category: one([...options.categories, '']),
            needs: some([...options.needs, 'other']),
            days: some(options.days),
            shifts: some(options.shifts),
            area: one([...options.areas, '']),
            budgetMax: Number(one(['0', '60000', '80000', '100000', '120000'])),
        } as any);
        const result = JSON.stringify([
            now.total,
            now.factors.map((f) => [f.key, f.score, f.ok]),
            now.strengths.map((f) => f.key),
            now.band,
        ]);
        if (i < samples.length)
            assert.equal(result, samples[i], `kombinasi ke-${i}`);
        hash.update(result + '\n');
        bands.add(now.band);
    }
    assert.equal(hash.digest('hex'), old.sha256);
    assert.equal(bands.size, 3);
});

void test('estimasi biaya sama dengan booking contoh', () => {
    assert.ok(old.bookings.length > 0);
    for (const { estCost, ...booking } of old.bookings)
        assert.equal(estimateCost(booking), estCost);
});

void test('aturan status booking', () => {
    assert.deepEqual(nextStatuses('seeker', 'active'), []);
    assert.deepEqual(nextStatuses('caregiver', 'pending'), [
        'confirmed',
        'declined',
    ]);
    assert.equal(nextStatuses('admin', 'completed').length, 5);
    // Belum lunas: perawatan belum bisa dimulai, tetapi yang sudah berjalan tidak terkunci.
    assert.deepEqual(nextStatuses('caregiver', 'confirmed', false), []);
    assert.deepEqual(nextStatuses('caregiver', 'confirmed'), ['active']);
    assert.deepEqual(nextStatuses('caregiver', 'active', false), ['completed']);
    assert.deepEqual(nextStatuses('admin', 'confirmed', false), [
        'pending',
        'declined',
        'cancelled',
    ]);
});

void test('tanggal mengikuti WIB, bukan UTC', () => {
    assert.equal(
        todayInJakarta(new Date('2026-12-26T17:30:00Z')),
        '2026-12-27',
    );
});
