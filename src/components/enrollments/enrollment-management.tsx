import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, BookOpen, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cadastrarAlunoMatricula } from "@/lib/enrollment-student.functions";
import { newEnrollmentStudentSchema, enrollmentInitialStatus } from "@/lib/enrollment-student";

export function EnrollmentManagement({ immediateAccess = false }: { immediateAccess?: boolean }) {
  const qc = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [alunoId, setAlunoId] = useState("");
  const [cursoId, setCursoId] = useState("");
  const [status, setStatus] = useState<"ativa" | "pendente">("ativa");
  const [modalidadeEscolhida, setModalidadeEscolhida] = useState("");
  const [novoAluno, setNovoAluno] = useState(false);
  const [dadosAluno, setDadosAluno] = useState({ nome_completo: "", email: "", cpf: "", telefone: "", data_nascimento: "" });
  const [alunoCadastrado, setAlunoCadastrado] = useState<{ id: string; nome_completo: string; temporaryPassword: string } | null>(null);
  const cadastrarAluno = useServerFn(cadastrarAlunoMatricula);
  const cadastro = useMutation({
    mutationFn: async () => {
      const parsed = newEnrollmentStudentSchema.safeParse(dadosAluno);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Confira os dados do aluno.");
      return cadastrarAluno({ data: parsed.data });
    },
    onSuccess: (aluno) => {
      setAlunoCadastrado(aluno);
      setAlunoId(aluno.id);
      setNovoAluno(false);
      setDadosAluno({ nome_completo: "", email: "", cpf: "", telefone: "", data_nascimento: "" });
      qc.invalidateQueries({ queryKey: ["secretaria-alunos-select"] });
      qc.invalidateQueries({ queryKey: ["super-admin-users-list"] });
      qc.invalidateQueries({ queryKey: ["super-admin-emails"] });
      toast.success("Aluno cadastrado com senha provisória e troca obrigatória. Agora confirme a matrícula.");
    },
    onError: (error: Error) => toast.error(error.message),
  });


  // Fetch all enrollments
  const { data: matriculas, isLoading } = useQuery({
    queryKey: ["secretaria-matriculas-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("matriculas")
        .select("*, profiles:aluno_id(nome_completo), cursos(titulo)")
        .order("data_matricula", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  // Fetch student profiles for select
  const { data: alunos } = useQuery({
    queryKey: ["secretaria-alunos-select"],
    queryFn: async () => {
      const { data: roleData } = await supabase.from("user_roles").select("user_id").eq("role", "aluno");
      const uids = (roleData ?? []).map((r) => r.user_id);
      if (uids.length === 0) return [];

      const { data } = await supabase.from("profiles").select("id, nome_completo").in("id", uids).order("nome_completo");
      return data ?? [];
    },
  });

  // Fetch active courses for select
  const { data: cursos } = useQuery({
    queryKey: ["secretaria-cursos-select"],
    queryFn: async () => {
      const { data } = await supabase.from("cursos").select("id, titulo, modalidade, modalidades_disponiveis, preco").eq("ativo", true).order("titulo");
      return data ?? [];
    },
  });

  const selectedCourseObj = cursos?.find((c) => c.id === cursoId);
  const modalities = selectedCourseObj?.modalidades_disponiveis || (selectedCourseObj?.modalidade ? [selectedCourseObj.modalidade] : ["online"]);

  const handleCursoChange = (cid: string) => {
    setCursoId(cid);
    const selected = cursos?.find((c) => c.id === cid);
    const opts = selected?.modalidades_disponiveis || (selected?.modalidade ? [selected.modalidade] : ["online"]);
    setModalidadeEscolhida(opts[0] || "online");
  };

  const matricularAluno = useMutation({
    mutationFn: async () => {
      if (!alunoId || !cursoId) throw new Error("Selecione o aluno e o curso.");

      // Check if already enrolled
      const { data: existing } = await supabase
        .from("matriculas")
        .select("id")
        .eq("aluno_id", alunoId)
        .eq("curso_id", cursoId)
        .maybeSingle();

      if (existing) throw new Error("O aluno já possui matrícula neste curso.");

      const preco = Number((selectedCourseObj as any)?.preco ?? 0);
      const initialStatus = enrollmentInitialStatus(immediateAccess, status);
      // Insert enrollment
      const { data: mat, error: matError } = await supabase
        .from("matriculas")
        .insert({
          aluno_id: alunoId,
          curso_id: cursoId,
          status: initialStatus,
          progresso: 0,
          modalidade_escolhida: modalidadeEscolhida || null,
        })
        .select("id, status, valor:curso_id")
        .single();

      if (matError) throw matError;

      // Verificar se o aluno é admin ou super_admin (isentos de cobrança)
      const { data: userRoles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", alunoId);
      const isAlunoAdminOrSuper = (userRoles ?? []).some(
        (r) => r.role === "admin" || r.role === "super_admin"
      );

      if (preco > 0 && !isAlunoAdminOrSuper) {
        // Insert a pending payment bill only if not admin/super_admin
        const { error: payError } = await supabase
          .from("pagamentos")
          .insert({
            matricula_id: mat.id,
            valor: preco,
            status: initialStatus === "ativa" ? "aprovado" : "pendente",
            metodo: initialStatus === "ativa" ? "dinheiro" : "pix",
            pago_em: initialStatus === "ativa" ? new Date().toISOString() : null,
            observacao: initialStatus === "ativa" ? "Matrícula paga no ato" : "Fatura de matrícula gerada",
          });
        if (payError) throw payError;
      }

      return mat;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["secretaria-matriculas-list"] });
      toast.success("Aluno matriculado com sucesso!");
      setIsAddOpen(false);
      setAlunoCadastrado(null);
      setAlunoId("");
      setCursoId("");
      setStatus("ativa");
      setModalidadeEscolhida("");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao matricular: ${err.message}`);
    },
  });

  const alterarStatus = useMutation({
    mutationFn: async ({
      id,
      novoStatus,
      alunoId,
      cursoId,
    }: {
      id: string;
      novoStatus: any;
      alunoId: string;
      cursoId: string;
    }) => {
      const { error } = await supabase
        .from("matriculas")
        .update({ status: novoStatus })
        .eq("id", id);
      if (error) throw error;

      if (novoStatus === "concluida") {
        // Find layout for this course
        const { data: layout } = await supabase
          .from("layouts_certificado")
          .select("id")
          .eq("curso_id", cursoId)
          .maybeSingle();

        let layoutId = layout?.id;
        if (!layoutId) {
          const { data: defaultLayout } = await supabase
            .from("layouts_certificado")
            .select("id")
            .eq("padrao", true)
            .maybeSingle();
          layoutId = defaultLayout?.id;
        }

        const { error: certError } = await supabase
          .from("certificados")
          .insert({
            aluno_id: alunoId,
            curso_id: cursoId,
            layout_id: layoutId || null,
          });

        if (certError && !certError.message.includes("duplicate key")) {
          throw certError;
        }
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["secretaria-matriculas-list"] });
      toast.success("Status de matrícula atualizado!");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  if (isLoading) {
    return <p className="text-muted-foreground p-4">Carregando matrículas…</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-4xl">Matrículas</h1>
          <p className="mt-1 text-muted-foreground">Registre e gerencie as inscrições dos alunos nos cursos do SETE.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          if (cadastro.isPending || matricularAluno.isPending) return;
          setIsAddOpen(open);
          if (!open) setAlunoCadastrado(null);
        }}>
          <DialogTrigger asChild>
            <Button className="bg-gold text-gold-foreground hover:bg-gold/90 flex items-center gap-2">
              <Plus className="h-4 w-4" /> Nova Matrícula
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Matricular Aluno</DialogTitle>
              <DialogDescription>Selecione um aluno existente ou cadastre um novo aluno antes de confirmar a matrícula.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-2">
                <Button variant={!novoAluno ? "default" : "outline"} disabled={cadastro.isPending} onClick={() => setNovoAluno(false)} aria-pressed={!novoAluno}>Aluno existente</Button>
                <Button variant={novoAluno ? "default" : "outline"} disabled={cadastro.isPending} onClick={() => setNovoAluno(true)} aria-pressed={novoAluno}>Cadastrar novo aluno</Button>
              </div>
              {novoAluno ? (
                <fieldset disabled={cadastro.isPending} className="space-y-3 rounded-lg border p-3">
                  <div className="space-y-1"><Label htmlFor="matricula-nome">Nome completo *</Label><Input id="matricula-nome" value={dadosAluno.nome_completo} onChange={(e) => setDadosAluno({ ...dadosAluno, nome_completo: e.target.value })} autoComplete="name" /></div>
                  <div className="space-y-1"><Label htmlFor="matricula-email">E-mail *</Label><Input id="matricula-email" type="email" value={dadosAluno.email} onChange={(e) => setDadosAluno({ ...dadosAluno, email: e.target.value })} autoComplete="email" /></div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1"><Label htmlFor="matricula-cpf">CPF</Label><Input id="matricula-cpf" value={dadosAluno.cpf} onChange={(e) => setDadosAluno({ ...dadosAluno, cpf: e.target.value })} /></div>
                    <div className="space-y-1"><Label htmlFor="matricula-telefone">Telefone / WhatsApp</Label><Input id="matricula-telefone" type="tel" value={dadosAluno.telefone} onChange={(e) => setDadosAluno({ ...dadosAluno, telefone: e.target.value })} autoComplete="tel" /></div>
                  </div>
                  <div className="space-y-1"><Label htmlFor="matricula-nascimento">Data de nascimento</Label><Input id="matricula-nascimento" type="date" value={dadosAluno.data_nascimento} onChange={(e) => setDadosAluno({ ...dadosAluno, data_nascimento: e.target.value })} /></div>
                  <p className="text-xs text-muted-foreground">Uma senha provisória segura será gerada e exibida aqui após o cadastro. Repasse ao aluno junto com o e-mail de acesso. A troca será obrigatória no primeiro acesso. Não será enviado convite. Depois, confirme a matrícula.</p>
                  <Button className="w-full" disabled={cadastro.isPending} onClick={() => cadastro.mutate()}>{cadastro.isPending ? "Cadastrando..." : "Cadastrar e selecionar aluno"}</Button>
                </fieldset>
              ) : <div className="space-y-2">
                <label className="text-sm font-semibold">Aluno</label>
                <Select value={alunoId} onValueChange={setAlunoId}>
                  <SelectTrigger aria-label="Aluno">
                    <SelectValue placeholder="Selecione o aluno..." />
                  </SelectTrigger>
                  <SelectContent>
                    {alunoCadastrado && !alunos?.some((a) => a.id === alunoCadastrado.id) && <SelectItem value={alunoCadastrado.id}>{alunoCadastrado.nome_completo}</SelectItem>}
                    {alunos?.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.nome_completo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>}

              {alunoCadastrado?.id === alunoId && <p className="rounded-lg border p-3 text-sm break-all">Aluno cadastrado. Senha provisória: <strong>{alunoCadastrado.temporaryPassword}</strong>. Troca obrigatória no primeiro acesso. Copie antes de confirmar a matrícula ou fechar esta janela; a senha não será exibida novamente.</p>}

              <div className="space-y-2">
                <label className="text-sm font-semibold">Curso</label>
                <Select value={cursoId} onValueChange={handleCursoChange}>
                  <SelectTrigger aria-label="Curso">
                    <SelectValue placeholder="Selecione o curso..." />
                  </SelectTrigger>
                  <SelectContent>
                    {cursos?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.titulo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {cursoId && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Modalidade</label>
                  <Select value={modalidadeEscolhida} onValueChange={setModalidadeEscolhida}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {modalities.map((m: string) => (
                        <SelectItem key={m} value={m}>
                          {m === "online" ? "Online (AVA)" : m === "presencial" ? "Presencial" : m === "hibrido" ? "Semi-presencial" : m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {immediateAccess ? <p className="rounded-lg border p-3 text-sm">Acesso ao curso liberado imediatamente após confirmar a matrícula.</p> : <div className="space-y-2">
                <label className="text-sm font-semibold">Status de Início</label>
                <Select value={status} onValueChange={(val: any) => setStatus(val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativa">Ativa (Acesso Imediato)</SelectItem>
                    <SelectItem value="pendente">Pendente (Aguardando Pagamento)</SelectItem>
                  </SelectContent>
                </Select>
              </div>}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="w-full" disabled={cadastro.isPending || matricularAluno.isPending} onClick={() => { setIsAddOpen(false); setAlunoCadastrado(null); }}>
                Cancelar
              </Button>
              <Button
                className="w-full bg-gold text-gold-foreground hover:bg-gold/90"
                onClick={() => matricularAluno.mutate()}
                disabled={matricularAluno.isPending || cadastro.isPending || novoAluno}
              >
                {matricularAluno.isPending ? "Matriculando..." : "Confirmar Matrícula"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {(!matriculas || matriculas.length === 0) ? (
        <Card className="border-dashed p-8 text-center text-muted-foreground">
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <p className="mt-4">Nenhuma matrícula registrada no sistema.</p>
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Curso</TableHead>
                <TableHead>Modalidade</TableHead>
                <TableHead>Data de Matrícula</TableHead>
                <TableHead>Progresso</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matriculas.map((m: any) => (
                <TableRow key={m.id}>
                  <TableCell className="font-semibold">{m.profiles?.nome_completo}</TableCell>
                  <TableCell>{m.cursos?.titulo}</TableCell>
                  <TableCell className="capitalize">
                    <Badge variant="outline">
                      {m.modalidade_escolhida === "online" ? "Online (AVA)" : m.modalidade_escolhida === "hibrido" ? "Semi-presencial" : m.modalidade_escolhida || (m.cursos?.modalidade === "hibrido" ? "Semi-presencial" : m.cursos?.modalidade)}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(m.data_matricula).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell className="font-mono text-xs">{m.progresso}%</TableCell>
                  <TableCell>
                    <Badge
                      variant={m.status === "ativa" ? "default" : "outline"}
                      className={m.status === "ativa" ? "bg-emerald-600 hover:bg-emerald-600 text-white" : ""}
                    >
                      {m.status === "ativa" ? "Ativa" : m.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap space-x-1">
                    {m.status !== "ativa" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => alterarStatus.mutate({ id: m.id, novoStatus: "ativa", alunoId: m.aluno_id, cursoId: m.curso_id })}
                      >
                        Ativar
                      </Button>
                    )}
                    {m.status === "ativa" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-amber-50 text-amber-700 hover:bg-amber-100 hover:text-amber-800 border-amber-200"
                          onClick={() => alterarStatus.mutate({ id: m.id, novoStatus: "concluida", alunoId: m.aluno_id, cursoId: m.curso_id })}
                        >
                          Concluir
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => alterarStatus.mutate({ id: m.id, novoStatus: "cancelada", alunoId: m.aluno_id, cursoId: m.curso_id })}
                        >
                          Cancelar
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
