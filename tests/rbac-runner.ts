import assert from 'node:assert';
import { canPublish, canApprove, canManageDesks, canManageUsers } from '../src/lib/auth';

console.log('▶ Running RBAC & Editorial Policy Unit Tests...');

// 1. Reporter tests
assert.strictEqual(canPublish('REPORTER'), false, 'Reporter should not have publishing permission');
assert.strictEqual(canApprove('REPORTER'), false, 'Reporter should not have approval permission');
assert.strictEqual(canManageDesks('REPORTER'), false, 'Reporter should not have desk delegation permission');
assert.strictEqual(canManageUsers('REPORTER'), false, 'Reporter should not have user administration permission');
console.log('✔ Reporter permission constraints validated.');

// 2. Section Editor tests
assert.strictEqual(canApprove('SECTION_EDITOR'), true, 'Section Editor should have approval permission');
assert.strictEqual(canPublish('SECTION_EDITOR'), false, 'Section Editor should not publish without higher grant');
console.log('✔ Section Editor boundary gates validated.');

// 3. TEAM & Super Admin tests
assert.strictEqual(canPublish('TEAM'), true, 'TEAM should have publishing permission');
assert.strictEqual(canManageDesks('TEAM'), true, 'TEAM should manage desk delegations');
assert.strictEqual(canManageUsers('TEAM'), true, 'TEAM should have user administration permission');
assert.strictEqual(canManageUsers('ADMIN'), false, 'Normal Admin must NOT manage users (Super Admin only)');
assert.strictEqual(canManageUsers('SUPER_ADMIN'), true, 'Super Admin must manage users');
console.log('✔ Administrative leadership gates validated.');

console.log('🎉 All automated unit test assertions passed successfully!');

