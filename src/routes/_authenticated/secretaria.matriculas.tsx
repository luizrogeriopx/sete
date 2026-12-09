import { createFileRoute } from "@tanstack/react-router";
import { EnrollmentManagement } from "@/components/enrollments/enrollment-management";

export const Route = createFileRoute("/_authenticated/secretaria/matriculas")({
  component: EnrollmentManagement,
});
