import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { passwordLevel } from '../../resources/js/lib/password.ts';

// Contoh yang sama dipakai AccountTest, jadi indikator dan server tidak bisa berbeda.
const cases: Record<string, string> = JSON.parse(
    readFileSync(new URL('./data/passwords.json', import.meta.url), 'utf8'),
);

for (const [password, level] of Object.entries(cases))
    void test(`"${password}" is ${level}`, () => {
        assert.equal(passwordLevel(password), level);
    });
