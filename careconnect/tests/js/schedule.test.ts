import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    SHIFT_START,
    shiftOf,
    shiftRange,
    startTimes,
    visitTime,
} from '../../resources/js/lib/schedule.ts';
import { SHIFTS } from '../../resources/js/lib/types.ts';

void test('tiap jam mulai masuk tepat satu waktu', () => {
    const all = SHIFTS.flatMap((shift) => startTimes(shift));
    assert.equal(all.length, 48);
    assert.equal(new Set(all).size, 48);
    for (const shift of SHIFTS) {
        assert.ok(startTimes(shift).includes(SHIFT_START[shift]));
        for (const time of startTimes(shift))
            assert.equal(shiftOf(time), shift);
    }
    assert.equal(shiftOf('22:00'), 'night');
    assert.equal(shiftOf('05:30'), 'night');
});

void test('jam selesai melewati tengah malam', () => {
    assert.deepEqual(visitTime({ start_time: '22:30', hours: 8 }), {
        time: '22:30',
        end: '06:30',
        hours: 8,
    });
    assert.deepEqual(shiftRange('morning'), { from: '06:00', to: '11:00' });
});
