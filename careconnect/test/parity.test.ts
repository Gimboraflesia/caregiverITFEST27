// Membandingkan logika baru dengan kode lama di folder js/ repo ini.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import {
    estimateCost,
    nextStatuses,
    todayInJakarta,
} from '../resources/js/lib/booking.ts';
import { scoreMatch } from '../resources/js/lib/matching.ts';

const old: any = {
    window: {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
};
vm.createContext(old);
for (const f of ['data', 'store', 'matching'])
    vm.runInContext(
        fs.readFileSync(new URL(`../../js/${f}.js`, import.meta.url), 'utf8'),
        old,
    );
const CC = old.window.CC;
CC.dayLabel = CC.areaLabel = (x: string) => x;
CC.money = String;
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x));

void test('skor sama dengan versi lama untuk 20.000 kombinasi', () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const some = (a: string[]) => a.filter(() => rnd() < 0.4);
    const one = (a: string[]) => a[Math.floor(rnd() * a.length)]!;
    const ids = (a: any[]) => a.map((x) => x[0] ?? x.id);
    const D = plain(CC.data),
        caregivers = plain(CC.caregivers()),
        bands = new Set<string>();
    for (let i = 0; i < 20000; i++) {
        const cg = caregivers[i % caregivers.length];
        const a: any = {
            category: one([...D.categories.map((c: any) => c.id), '']),
            needs: some([...ids(D.needs), 'other']),
            days: some(ids(D.days)),
            shifts: some(ids(D.shifts)),
            area: one([...ids(D.areas), '']),
            budgetMax: one(['0', '60000', '80000', '100000', '120000']),
        };
        a.budgetMax = +a.budgetMax;
        const was = CC.score(cg, a),
            now = scoreMatch(cg, a);
        assert.equal(now.total, was.total);
        assert.deepEqual(
            now.factors.map((f) => [f.key, f.score, f.ok]),
            plain(was.factors.map((f: any) => [f.key, f.score, f.ok])),
        );
        assert.deepEqual(
            now.strengths.map((f) => f.key),
            plain(was.strengths.map((f: any) => f.key)),
        );
        assert.equal(
            {
                strong: 'Strong match',
                good: 'Good match',
                partial: 'Partial match',
            }[now.band],
            was.band.label,
        );
        bands.add(now.band);
    }
    assert.equal(bands.size, 3);
});

void test('estimasi biaya sama dengan booking contoh', () => {
    for (const b of CC.S().bookings)
        assert.equal(
            estimateCost({
                rate: b.rate,
                hours: b.hours,
                days: b.days.length,
                weeks: b.weeks,
            }),
            b.estCost,
        );
});

void test('aturan status booking', () => {
    assert.deepEqual(nextStatuses('seeker', 'active'), []);
    assert.deepEqual(nextStatuses('caregiver', 'pending'), [
        'confirmed',
        'declined',
    ]);
    assert.equal(nextStatuses('admin', 'completed').length, 5);
});

void test('tanggal mengikuti WIB, bukan UTC', () => {
    assert.equal(
        todayInJakarta(new Date('2026-12-26T17:30:00Z')),
        '2026-12-27',
    );
});
