BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

SET LOCAL search_path = public, extensions;

SELECT plan(12);

SELECT ok(
    (SELECT relrowsecurity FROM pg_class
     WHERE oid = 'public.profiles'::regclass),
    'Profiles RLS enabled'
);

SELECT ok(
    (SELECT relrowsecurity FROM pg_class
     WHERE oid = 'public.properties'::regclass),
    'Properties RLS enabled'
);

SELECT ok(
    (SELECT relrowsecurity FROM pg_class
     WHERE oid = 'public.sponsors'::regclass),
    'Sponsors RLS enabled'
);

SELECT ok(
    (SELECT relrowsecurity FROM pg_class
     WHERE oid = 'public.property_sponsors'::regclass),
    'Property sponsors RLS enabled'
);

SELECT ok(
    (SELECT relrowsecurity FROM pg_class
     WHERE oid = 'public.inquiries'::regclass),
    'Inquiries RLS enabled'
);

INSERT INTO auth.users (id, email)
VALUES
('00000000-0000-4000-8000-000000000001',
 'owner1@example.com'),
('00000000-0000-4000-8000-000000000002',
 'owner2@example.com');

INSERT INTO public.profiles (id, full_name, role)
VALUES
('00000000-0000-4000-8000-000000000001',
 'Test Owner One', 'owner'),
('00000000-0000-4000-8000-000000000002',
 'Test Owner Two', 'owner');

INSERT INTO public.properties
(owner_id, title, price, status)
VALUES
('00000000-0000-4000-8000-000000000001',
 'Audit Public Listing', 1000, 'approved'),
('00000000-0000-4000-8000-000000000001',
 'Audit Private Listing', 1500, 'pending');

SET LOCAL ROLE anon;

SELECT is(
    (SELECT count(*) FROM public.properties
     WHERE title = 'Audit Public Listing'),
    1::bigint,
    'Anonymous users can read approved listings'
);

SELECT is(
    (SELECT count(*) FROM public.properties
     WHERE title = 'Audit Private Listing'),
    0::bigint,
    'Anonymous users cannot read pending listings'
);

RESET ROLE;

SET LOCAL ROLE authenticated;

SET LOCAL request.jwt.claim.sub =
'00000000-0000-4000-8000-000000000001';

SELECT is(
    (SELECT count(*) FROM public.properties
     WHERE title = 'Audit Private Listing'),
    1::bigint,
    'Owner can read own pending listing'
);

SET LOCAL request.jwt.claim.sub =
'00000000-0000-4000-8000-000000000002';

SELECT is(
    (SELECT count(*) FROM public.properties
     WHERE title = 'Audit Private Listing'),
    0::bigint,
    'Other users cannot read private listing'
);

SELECT is_empty(
    $$UPDATE public.properties
      SET price = 500
      WHERE title = 'Audit Public Listing'
      RETURNING id$$,
    'Other users cannot modify owner listing'
);

SELECT throws_ok(
    $$INSERT INTO public.properties
      (owner_id, title, price, status)
      VALUES
      ('00000000-0000-4000-8000-000000000001',
       'Unauthorized Listing', 1000, 'pending')$$,
    '42501',
    NULL,
    'Users cannot insert listings for other owners'
);

SELECT throws_ok(
    $$INSERT INTO public.properties
      (owner_id, title, price, status)
      VALUES
      ('00000000-0000-4000-8000-000000000002',
       'Unauthorized Approval', 1000, 'approved')$$,
    '42501',
    NULL,
    'Users cannot approve their own new listings'
);

RESET ROLE;

SELECT * FROM finish();

ROLLBACK;