import { z } from "zod";

export const newEnrollmentStudentSchema = z.object({
  nome_completo: z.string().trim().min(3, "Informe o nome completo (mínimo de 3 caracteres).").max(150),
  email: z.string().trim().email("Informe um e-mail válido.").max(255),
  cpf: z.string().trim().max(20).default(""),
  telefone: z.string().trim().max(30).default(""),
  data_nascimento: z.string().refine((value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))), "Informe uma data válida.").default(""),
});

export type NewEnrollmentStudent = z.infer<typeof newEnrollmentStudentSchema>;

export function enrollmentInitialStatus(immediateAccess: boolean, chosen: "ativa" | "pendente") {
  return immediateAccess ? "ativa" : chosen;
}