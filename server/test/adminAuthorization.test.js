import test from 'node:test';
import assert from 'node:assert/strict';

process.env.ACCESS_TOKEN_SECRET ||= 'unit-test-only-access-token-secret-with-sufficient-length-0000000000000000';
const [{ authenticate, authorize }, { accountModelForRole }, { signAccessToken }] = await Promise.all([
  import('../src/middlewares/auth.middleware.js'),
  import('../src/utils/account.js'),
  import('../src/utils/token.js')
]);

const response = () => ({
  statusCode: null,
  payload: null,
  status(code) { this.statusCode = code; return this; },
  json(payload) { this.payload = payload; return this; }
});

async function authenticateAs(role) {
  const Account = accountModelForRole(role);
  const originalFindById = Account.findById;
  const user = {
    id: `${role}-id`,
    _id: `${role}-id`,
    role,
    name: 'Test user',
    email: 'test@example.com',
    refreshTokenHash: 'active-session-hash'
  };
  Account.findById = () => ({ select: async () => user });
  try {
    const token = signAccessToken({ id: user.id, role });
    const req = { get: () => `Bearer ${token}` };
    const res = response();
    let continued = false;
    await authenticate(req, res, () => { continued = true; });
    assert.equal(continued, true);
    return { req, res };
  } finally {
    Account.findById = originalFindById;
  }
}

for (const role of ['donor', 'patient']) {
  test(`admin RBAC rejects a signed ${role} access token with 403`, () => {
    return authenticateAs(role).then(({ req, res }) => {
      let continued = false;
      authorize('admin')(req, res, () => { continued = true; });
      assert.equal(res.statusCode, 403);
      assert.equal(continued, false);
    });
  });
}

test('admin RBAC permits an admin role', () => {
  return authenticateAs('admin').then(({ req, res }) => {
    let continued = false;
    authorize('admin')(req, res, () => { continued = true; });
    assert.equal(continued, true);
    assert.equal(res.statusCode, null);
  });
});
