import type { SupabaseClient } from "@supabase/supabase-js";
import type { NewEnrollmentStudent } from "./enrollment-student";

export function generateEnrollmentPassword() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return "SetE!" + Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function assertEnrollmentRegistrar(client: SupabaseClient, userId: string) {
  for (const role of ["super_admin", "secretaria"]) {
    const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: role });
    if (error) throw new Error("Não foi possível verificar sua permissão.");
    if (data === true) return;
  }
  throw new Error("Apenas Super Admin e Secretaria podem cadastrar alunos nesta tela.");
}

export async function createEnrollmentStudent(client: SupabaseClient, input: NewEnrollmentStudent) {
  const temporaryPassword = generateEnrollmentPassword();
  const { data, error } = await client.auth.admin.createUser({
    email: input.email,
    password: temporaryPassword,
    email_confirm: true,
    user_metadata: {
      must_change_password: true,
      nome_completo: input.nome_completo,
      cpf: input.cpf || null,
      telefone: input.telefone || null,
      data_nascimento: input.data_nascimento || null,
    },
  });
  if (error || !data.user) {
    throw new Error("Não foi possível cadastrar o aluno. Confira o e-mail; se já houver uma conta, selecione o aluno existente.");
  }
  return { id: data.user.id, nome_completo: input.nome_completo, temporaryPassword };
}