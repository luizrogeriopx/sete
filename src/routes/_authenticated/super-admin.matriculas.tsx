import { createFileRoute, redirect } from "@tanstack/react-router";
import { EnrollmentManagement } from "@/components/enrollments/enrollment-management";

export const Route = createFileRoute("/_authenticated/super-admin/matriculas")({
  beforeLoad: ({ context }) => {
    if (!context.roles.includes("super_admin")) {
      throw redirect({ to: "/aluno" });
    }
  },
  head: () => ({
    meta: [
      { title: "Matrículas | Super Admin — SETE" },
      { name: "description", content: "Registre e gerencie matrículas dos alunos nos cursos do SETE." },
      { property: "og:title", content: "Matrículas | Super Admin — SETE" },
      { property: "og:description", content: "Gerenciamento de matrículas dos alunos do SETE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => <EnrollmentManagement immediateAccess />,
});