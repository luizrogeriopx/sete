import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { newEnrollmentStudentSchema } from "./enrollment-student";

export const cadastrarAlunoMatricula = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => newEnrollmentStudentSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { assertEnrollmentRegistrar, inviteEnrollmentStudent } = await import("./enrollment-student.server");
    await assertEnrollmentRegistrar(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return inviteEnrollmentStudent(supabaseAdmin, data);
  });