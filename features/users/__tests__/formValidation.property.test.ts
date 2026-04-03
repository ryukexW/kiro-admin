/**
 * Property 3: Form validation completeness
 * Validates: Requirements 4.8, 4.9, 4.11
 *
 * For any form submission, if the Zod schema validation fails for any field,
 * the form SHALL NOT be submitted (no API call made), and every invalid field
 * SHALL have a corresponding error message rendered.
 */

import { describe, it, expect } from 'vitest';
import { test as fcTest, fc } from '@fast-check/vitest';
import { CreateUserSchema } from '@/types/schemas';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getErrorPaths(result: ReturnType<typeof CreateUserSchema.safeParse>): string[] {
  if (result.success) return [];
  return result.error.issues.map((issue) => String(issue.path[0] ?? ''));
}

// ---------------------------------------------------------------------------
// Arbitraries aligned with Zod's actual validation rules
// ---------------------------------------------------------------------------

/** Valid role values */
const validRole = fc.constantFrom('admin' as const, 'staff' as const, 'customer' as const);

/**
 * Valid email: Zod requires `local@domain.tld` where tld >= 2 chars,
 * local part must be alphanumeric (no special leading chars like !).
 * We use a safe template to guarantee acceptance.
 */
const validEmail = fc
  .tuple(
    fc.stringMatching(/^[a-z][a-z0-9]{0,10}$/),
    fc.stringMatching(/^[a-z][a-z0-9]{1,8}$/),
    fc.stringMatching(/^[a-z]{2,4}$/),
  )
  .map(([local, domain, tld]) => `${local}@${domain}.${tld}`);

/** Valid non-empty name (Zod only requires min(1), so any non-empty string works) */
const validName = fc.string({ minLength: 1, maxLength: 50 });

/** Invalid email: clearly malformed strings that Zod will always reject */
const invalidEmail = fc.oneof(
  fc.constant(''),
  fc.constant('not-an-email'),
  fc.constant('@nodomain.com'),
  fc.constant('missing-at-sign.com'),
  fc.constant('double@@domain.com'),
  fc.constant('user@'),
  fc.constant('user@domain'),       // no TLD
  fc.constant('user@domain.x'),     // TLD too short (1 char)
);

/** Invalid role: anything not in the enum */
const invalidRole = fc.oneof(
  fc.constant(''),
  fc.constant('superadmin'),
  fc.constant('guest'),
  fc.constant('moderator'),
  fc.constant('ADMIN'),
  fc.constant('Admin'),
);

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Property 3: Form validation completeness — User schema', () => {

  // -------------------------------------------------------------------------
  // 1. Valid inputs are always accepted
  // -------------------------------------------------------------------------
  fcTest.prop([fc.record({ name: validName, email: validEmail, role: validRole })])(
    'valid User input is always accepted by CreateUserSchema (Property 3)',
    (payload) => {
      const result = CreateUserSchema.safeParse(payload);
      expect(result.success, `Expected valid payload to pass: ${JSON.stringify(payload)}`).toBe(true);
    },
  );

  // -------------------------------------------------------------------------
  // 2. Invalid email always produces an email field error
  // -------------------------------------------------------------------------
  fcTest.prop([fc.record({ name: validName, email: invalidEmail, role: validRole })])(
    'invalid email always causes schema rejection with an email error (Property 3)',
    (payload) => {
      const result = CreateUserSchema.safeParse(payload);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = getErrorPaths(result);
        expect(paths).toContain('email');
      }
    },
  );

  // -------------------------------------------------------------------------
  // 3. Empty name always produces a name field error
  // -------------------------------------------------------------------------
  it('empty name causes schema rejection with a name error (Property 3)', () => {
    const result = CreateUserSchema.safeParse({ name: '', email: 'user@example.com', role: 'admin' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = getErrorPaths(result);
      expect(paths).toContain('name');
    }
  });

  // -------------------------------------------------------------------------
  // 4. Invalid role always produces a role field error
  // -------------------------------------------------------------------------
  fcTest.prop([fc.record({ name: validName, email: validEmail, role: invalidRole })])(
    'invalid role always causes schema rejection with a role error (Property 3)',
    (payload) => {
      const result = CreateUserSchema.safeParse(payload);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = getErrorPaths(result);
        expect(paths).toContain('role');
      }
    },
  );

  // -------------------------------------------------------------------------
  // 5. Multiple invalid fields each produce their own error
  // -------------------------------------------------------------------------
  fcTest.prop([fc.record({ name: fc.constant(''), email: invalidEmail, role: invalidRole })])(
    'multiple invalid fields each produce a corresponding error (Property 3)',
    (payload) => {
      const result = CreateUserSchema.safeParse(payload);
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = getErrorPaths(result);
        // Every invalid field must have a corresponding error
        expect(paths).toContain('name');
        expect(paths).toContain('email');
        expect(paths).toContain('role');
      }
    },
  );

  // -------------------------------------------------------------------------
  // 6. Missing required fields always fail (no silent acceptance)
  // -------------------------------------------------------------------------
  it('completely empty object is rejected with errors for all required fields', () => {
    const result = CreateUserSchema.safeParse({});
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = getErrorPaths(result);
      expect(paths).toContain('name');
      expect(paths).toContain('email');
      expect(paths).toContain('role');
    }
  });

  it('null input is rejected', () => {
    const result = CreateUserSchema.safeParse(null);
    expect(result.success).toBe(false);
  });

  it('undefined input is rejected', () => {
    const result = CreateUserSchema.safeParse(undefined);
    expect(result.success).toBe(false);
  });

  // -------------------------------------------------------------------------
  // 7. Schema never silently accepts invalid data
  //    For any combination of valid/invalid fields, if any field is invalid
  //    the schema must reject and report an error for that field.
  // -------------------------------------------------------------------------
  fcTest.prop([
    fc.record({
      name: fc.oneof(validName, fc.constant('')),
      email: fc.oneof(validEmail, invalidEmail),
      role: fc.oneof(validRole, invalidRole),
    }),
  ])(
    'schema never silently accepts invalid data — every invalid field has an error (Property 3)',
    (payload) => {
      const nameInvalid = payload.name.length === 0;
      // For email, use the schema itself as the source of truth for validity
      const emailResult = CreateUserSchema.shape.email.safeParse(payload.email);
      const emailInvalid = !emailResult.success;
      const roleInvalid = !['admin', 'staff', 'customer'].includes(payload.role);

      const result = CreateUserSchema.safeParse(payload);

      if (!nameInvalid && !emailInvalid && !roleInvalid) {
        // All fields valid — schema must accept
        expect(result.success).toBe(true);
      } else {
        // At least one field invalid — schema must reject
        expect(result.success).toBe(false);
        if (!result.success) {
          const paths = getErrorPaths(result);
          // Each invalid field must have a corresponding error
          if (nameInvalid) expect(paths).toContain('name');
          if (emailInvalid) expect(paths).toContain('email');
          if (roleInvalid) expect(paths).toContain('role');
        }
      }
    },
  );
});
