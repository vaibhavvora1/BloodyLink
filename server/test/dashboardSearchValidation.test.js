import test from 'node:test';
import assert from 'node:assert/strict';
import {
  donorDonationsQuerySchema,
  donorRequestsQuerySchema,
  escapeSearchRegex,
  patientRequestsQuerySchema
} from '../src/validations/dashboardSearch.validation.js';

test('search regex escapes metacharacters and permits literal special-character searches', () => {
  assert.equal(escapeSearchRegex('([*'), '\\(\\[\\*');
  for (const schema of [patientRequestsQuerySchema, donorRequestsQuerySchema, donorDonationsQuerySchema]) {
    assert.equal(schema.safeParse({ search: '([*' }).success, true);
  }
});

test('dashboard search rejects long searches and client-supplied owner IDs', () => {
  assert.equal(patientRequestsQuerySchema.safeParse({ search: 'x'.repeat(51) }).success, false);
  assert.equal(donorRequestsQuerySchema.safeParse({ donorId: 'another-user' }).success, false);
  assert.equal(donorDonationsQuerySchema.safeParse({ patientId: 'another-user' }).success, false);
});

test('donation history filters validate status and date ranges', () => {
  assert.equal(donorDonationsQuerySchema.safeParse({ status: 'pending', from: '2025-01-02', to: '2025-01-01' }).success, false);
  assert.equal(donorDonationsQuerySchema.safeParse({ status: 'approved' }).success, false);
  assert.equal(donorDonationsQuerySchema.safeParse({ from: '2025-02-29' }).success, false);
});
