-- ARENA X1: solicitação de aprovação sem trava de "proveniência" de e-mail.
-- Conta auto-confirmada (Confirm email desligado no Supabase Auth) nasce sem
-- confirmation_sent_at/invited_at e a policy anterior bloqueava o INSERT em
-- bmw_x1_members, mesmo com a conta autenticada e e-mail confirmado.
-- Segurança mantida: só conta autenticada, user_id = auth.uid(), status
-- pending, requester_email = e-mail do JWT, e-mail confirmado
-- (bmw_auth.is_verified_email) e aprovação manual de Raphael/Luis na Gestão.

DROP POLICY IF EXISTS bmw_member_request ON public.bmw_x1_members;
CREATE POLICY bmw_member_request
ON public.bmw_x1_members
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND status = 'pending'
  AND approved_by IS NULL
  AND approved_at IS NULL
  AND requester_email = lower((SELECT auth.jwt() ->> 'email'))
  AND bmw_auth.is_verified_email()
);

COMMENT ON POLICY bmw_member_request ON public.bmw_x1_members
IS 'BMW X1: conta autenticada com e-mail confirmado pode solicitar aprovação; Raphael/Luis aprovam na Gestão.';
