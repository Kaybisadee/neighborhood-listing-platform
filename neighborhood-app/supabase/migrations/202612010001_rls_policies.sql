-- Public users can view approved properties
CREATE POLICY "Public can view approved properties"
ON public.properties
FOR SELECT
TO anon, authenticated
USING (status = 'approved');

-- Owners can view their own properties
CREATE POLICY "Owners can view own properties"
ON public.properties
FOR SELECT
TO authenticated
USING (auth.uid() = owner_id);

-- Owners can create pending properties
CREATE POLICY "Owners can insert own properties"
ON public.properties
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = owner_id
    AND status = 'pending'
);