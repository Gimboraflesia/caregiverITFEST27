import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
    groupNeeds,
    NEED_GROUPS,
    offeredNeeds,
} from '../../resources/js/lib/needs.ts';

const { needs, categories } = JSON.parse(
    readFileSync(
        new URL('../../database/data/reference.json', import.meta.url),
        'utf8',
    ),
) as { needs: { id: string }[]; categories: { needs: string[] }[] };
const ids = needs.map((n) => n.id);

void test('setiap kebutuhan punya tepat satu kelompok', () => {
    assert.deepEqual(Object.values(NEED_GROUPS).flat().sort(), [...ids].sort());
});

void test('pekerjaan rumah tidak ditawarkan lagi, kecuali sudah dipilih', () => {
    assert.ok(!offeredNeeds(ids).includes('housework'));
    assert.ok(offeredNeeds(ids, ['housework']).includes('housework'));
    assert.equal(offeredNeeds(ids).length, ids.length - 1);
});

void test('tidak ada pilihan yang hilang, dan yang umum tampil lebih dulu', () => {
    for (const { needs: typical } of categories) {
        const groups = groupNeeds([...ids, 'baru'], typical);
        assert.deepEqual(
            groups.flatMap((g) => g.ids).sort(),
            [...ids, 'baru'].sort(),
        );
        for (const group of groups) {
            const marks = group.ids.map((id) => typical.includes(id));
            assert.ok(!marks.join().includes('false,true'));
        }
    }
});
