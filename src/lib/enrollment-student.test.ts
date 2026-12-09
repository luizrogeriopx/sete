import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import type { SupabaseClient } from "@supabase/supabase-js";
import { newEnrollmentStudentSchema } from "./enrollment-student";
import { assertEnrollmentRegistrar, inviteEnrollmentStudent } from "./enrollment-student.server";

describe("new student in enrollment", () => {
  test("requires a name and valid email before creating the student", () => {
    assert.equal(newEnrollmentStudentSchema.safeParse({ nome_completo: "", email: "" }).success, false);
    assert.equal(newEnrollmentStudentSchema.safeParse({ nome_completo: "Aluno teste", email: "invalido" }).success, false);
    assert.equal(newEnrollmentStudentSchema.safeParse({ nome_completo: "Aluno teste", email: "aluno@example.com" }).success, true);
  });

  test("only Super Admin or Secretaria can register a student", async () => {
    for (const allowedRole of ["super_admin", "secretaria"]) {
      const client = { rpc: async (_fn: string, args: { _role: string }) => ({ data: args._role === allowedRole, error: null }) } as unknown as SupabaseClient;
      await assertEnrollmentRegistrar(client, "caller");
    }
    const denied = { rpc: async () => ({ data: false, error: null }) } as unknown as SupabaseClient;
    await assert.rejects(() => assertEnrollmentRegistrar(denied, "caller"), /Apenas Super Admin e Secretaria/);
  });

  test("registers by invitation and returns the new student for enrollment selection", async () => {
    const input = newEnrollmentStudentSchema.parse({ nome_completo: "Novo aluno", email: "aluno@example.com", cpf: "123", telefone: "456", data_nascimento: "2000-01-01" });
    let invited = false;
    const client = { auth: { admin: { inviteUserByEmail: async (email: string, options: { redirectTo: string; data: Record<string, unknown> }) => {
      invited = true;
      assert.equal(email, input.email);
      assert.deepEqual(options.data, { nome_completo: input.nome_completo, cpf: "123", telefone: "456", data_nascimento: "2000-01-01" });
      assert.equal(options.redirectTo, "https://seteteologia.com.br/auth?modo=redefinir");
      return { data: { user: { id: "new-student-id" } }, error: null };
    } } } } as unknown as SupabaseClient;
    const result = await inviteEnrollmentStudent(client, input);
    assert.equal(invited, true);
    assert.deepEqual(result, { id: "new-student-id", nome_completo: "Novo aluno" });
  });

  test("a failed invitation never returns a student to enroll", async () => {
    const client = { auth: { admin: { inviteUserByEmail: async () => ({ data: { user: null }, error: { message: "Existing account" } }) } } } as unknown as SupabaseClient;
    const input = newEnrollmentStudentSchema.parse({ nome_completo: "Aluno teste", email: "aluno@example.com" });
    await assert.rejects(() => inviteEnrollmentStudent(client, input), /se já houver uma conta/);
  });
});