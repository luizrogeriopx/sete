import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import type { SupabaseClient } from "@supabase/supabase-js";
import { newEnrollmentStudentSchema, enrollmentInitialStatus } from "./enrollment-student";
import { assertEnrollmentRegistrar, createEnrollmentStudent, generateEnrollmentPassword } from "./enrollment-student.server";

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

  test("creates a confirmed account with a temporary password and mandatory change, without invitation", async () => {
    const input = newEnrollmentStudentSchema.parse({ nome_completo: "Novo aluno", email: "aluno@example.com", cpf: "123", telefone: "456", data_nascimento: "2000-01-01" });
    let created = false;
    let temporaryPassword = "";
    const client = { auth: { admin: { createUser: async (options: { email: string; password: string; email_confirm: boolean; user_metadata: Record<string, unknown> }) => {
      created = true;
      assert.equal(options.email, input.email);
      temporaryPassword = options.password;
      assert.match(options.password, /^SetE![0-9a-f]{36}$/);
      assert.equal(options.email_confirm, true);
      assert.deepEqual(options.user_metadata, { must_change_password: true, nome_completo: input.nome_completo, cpf: "123", telefone: "456", data_nascimento: "2000-01-01" });
      return { data: { user: { id: "new-student-id" } }, error: null };
    }, inviteUserByEmail: () => { throw new Error("Must not send invitations"); } } } } as unknown as SupabaseClient;
    const result = await createEnrollmentStudent(client, input);
    assert.equal(created, true);
    assert.deepEqual(result, { id: "new-student-id", nome_completo: "Novo aluno", temporaryPassword });
  });

  test("generates different strong temporary passwords per account", () => {
    assert.notEqual(generateEnrollmentPassword(), generateEnrollmentPassword());
    assert.match(generateEnrollmentPassword(), /^SetE![0-9a-f]{36}$/);
  });

  test("a failed account creation never returns a student to enroll or resets an existing password", async () => {
    const client = { auth: { admin: { createUser: async () => ({ data: { user: null }, error: { message: "Existing account" } }) } } } as unknown as SupabaseClient;
    const input = newEnrollmentStudentSchema.parse({ nome_completo: "Aluno teste", email: "aluno@example.com" });
    await assert.rejects(() => createEnrollmentStudent(client, input), /se já houver uma conta/);
  });

  test("Super Admin enrollments always grant immediate access", () => {
    assert.equal(enrollmentInitialStatus(true, "pendente"), "ativa");
    assert.equal(enrollmentInitialStatus(true, "ativa"), "ativa");
  });

  test("Secretaria keeps the existing pending or active selection", () => {
    assert.equal(enrollmentInitialStatus(false, "pendente"), "pendente");
    assert.equal(enrollmentInitialStatus(false, "ativa"), "ativa");
  });
});
