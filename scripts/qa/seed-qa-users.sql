-- Idempotent QA demo account provisioning (dev project only).
-- Mirrors the proven auth.users + auth.identities shape from
-- .planning/db-reset/grants-and-userB.sql.
-- NEVER touches qa@daggerheart.local or rls-qa-b@daggerheart-qa.invalid.

DELETE FROM auth.users
WHERE email IN (
  'qa-gm@daggerheart-qa.invalid',
  'qa-player1@daggerheart-qa.invalid',
  'qa-player2@daggerheart-qa.invalid'
);

DO $$
DECLARE
  qa_emails TEXT[] := ARRAY[
    'qa-gm@daggerheart-qa.invalid',
    'qa-player1@daggerheart-qa.invalid',
    'qa-player2@daggerheart-qa.invalid'
  ];
  qa_passwords TEXT[] := ARRAY[
    'QaSeed!2026gm',
    'QaSeed!2026p1',
    'QaSeed!2026p2'
  ];
  uid UUID;
  i INT;
BEGIN
  FOR i IN 1..array_length(qa_emails, 1) LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, recovery_sent_at, last_sign_in_at,
      raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated',
      qa_emails[i], crypt(qa_passwords[i], gen_salt('bf')),
      NOW(), NOW(), NOW(),
      '{"provider":"email","providers":["email"]}', '{}',
      NOW(), NOW(), '', '', '', ''
    );
    INSERT INTO auth.identities (
      id, user_id, provider_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), uid, qa_emails[i],
      jsonb_build_object('sub', uid::text, 'email', qa_emails[i]),
      'email', NOW(), NOW(), NOW()
    );
  END LOOP;
END $$;

SELECT id, email, email_confirmed_at IS NOT NULL AS confirmed
FROM auth.users
WHERE email LIKE '%daggerheart-qa.invalid' OR email = 'qa@daggerheart.local'
ORDER BY email;
