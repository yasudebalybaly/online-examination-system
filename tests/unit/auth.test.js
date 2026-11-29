const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { requireJwtSecret } = require('../../backend/services/authService');

describe('authentication primitives', () => {
  test('bcrypt verifies the matching password', async () => {
    const hash = await bcrypt.hash('Test@1234', 4);
    expect(await bcrypt.compare('Test@1234', hash)).toBe(true);
    expect(await bcrypt.compare('wrong-password', hash)).toBe(false);
  });

  test('JWT contains role and validates with the configured secret', () => {
    const secret = requireJwtSecret();
    const token = jwt.sign({ id:1, role:'teacher' }, secret);
    expect(jwt.verify(token, secret)).toMatchObject({ id:1, role:'teacher' });
  });

  test('JWT verification rejects an invalid token', () => {
    const secret = requireJwtSecret();
    expect(() => jwt.verify('invalid-token', secret)).toThrow();
  });

  test('JWT secret is required and cannot be empty', () => {
    const originalSecret = process.env.JWT_SECRET;
    delete process.env.JWT_SECRET;
    expect(() => requireJwtSecret()).toThrow('Server JWT configuration is missing');

    process.env.JWT_SECRET = '   ';
    expect(() => requireJwtSecret()).toThrow('Server JWT configuration is missing');
    process.env.JWT_SECRET = originalSecret;
  });
});
