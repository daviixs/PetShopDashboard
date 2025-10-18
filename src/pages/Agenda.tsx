import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useData } from "@/contexts/DataContext";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Clock, Plus, X, Settings } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

export default function Agenda() {
  const {
    agendamentos,
    configuracaoAgenda,
    adicionarAgendamento,
    cancelarAgendamento,
    bloquearDia,
    desbloquearDia,
    atualizarConfiguracao,
    getAgendamentosDoDia,
  } = useData();

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [novoAgendamento, setNovoAgendamento] = useState({
    hora: "",
    servico: "",
    pet: "",
    dono: "",
  });

  const [config, setConfig] = useState(configuracaoAgenda);

  const handleSaveConfig = () => {
    atualizarConfiguracao(config);
    setIsConfigOpen(false);
    toast({ title: "Configurações salvas com sucesso!" });
  };

  const handleAddAgendamento = () => {
    if (!selectedDate || !novoAgendamento.hora || !novoAgendamento.servico || !novoAgendamento.pet || !novoAgendamento.dono) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }

    adicionarAgendamento({
      data: format(selectedDate, "yyyy-MM-dd"),
      hora: novoAgendamento.hora,
      servico: novoAgendamento.servico,
      pet: novoAgendamento.pet,
      dono: novoAgendamento.dono,
    });

    setNovoAgendamento({ hora: "", servico: "", pet: "", dono: "" });
    setIsAddOpen(false);
    toast({ title: "Agendamento adicionado com sucesso!" });
  };

  const handleBloquearDia = () => {
    if (!selectedDate) return;
    const dataStr = format(selectedDate, "yyyy-MM-dd");
    
    if (configuracaoAgenda.diasBloqueados.includes(dataStr)) {
      desbloquearDia(dataStr);
      toast({ title: "Dia desbloqueado!" });
    } else {
      bloquearDia(dataStr);
      toast({ title: "Dia bloqueado!" });
    }
  };

  const isDiaBloqueado = (date: Date) => {
    const dataStr = format(date, "yyyy-MM-dd");
    return configuracaoAgenda.diasBloqueados.includes(dataStr);
  };

  const agendamentosDoDia = selectedDate ? getAgendamentosDoDia(format(selectedDate, "yyyy-MM-dd")) : [];

  const gerarHorariosDisponiveis = () => {
    const horarios: string[] = [];
    const [horaInicio, minutoInicio] = configuracaoAgenda.horaInicio.split(":").map(Number);
    const [horaFim, minutoFim] = configuracaoAgenda.horaFim.split(":").map(Number);
    
    let horaAtual = horaInicio * 60 + minutoInicio;
    const horaFimMinutos = horaFim * 60 + minutoFim;

    while (horaAtual < horaFimMinutos) {
      const h = Math.floor(horaAtual / 60);
      const m = horaAtual % 60;
      horarios.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
      horaAtual += configuracaoAgenda.intervaloMinutos;
    }

    return horarios;
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Agenda</h1>
            <p className="text-muted-foreground mt-2">
              Gerencie horários e atendimentos
            </p>
          </div>
          <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Configurações
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Configurações da Agenda</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Intervalo entre horários (minutos)</Label>
                  <Input
                    type="number"
                    value={config.intervaloMinutos}
                    onChange={(e) => setConfig({ ...config, intervaloMinutos: Number(e.target.value) })}
                    min="15"
                    step="15"
                  />
                </div>
                <div>
                  <Label>Horário de início</Label>
                  <Input
                    type="time"
                    value={config.horaInicio}
                    onChange={(e) => setConfig({ ...config, horaInicio: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Horário de término</Label>
                  <Input
                    type="time"
                    value={config.horaFim}
                    onChange={(e) => setConfig({ ...config, horaFim: e.target.value })}
                  />
                </div>
                <Button onClick={handleSaveConfig} className="w-full">
                  Salvar Configurações
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Calendário</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={ptBR}
                className="rounded-md border"
                modifiers={{
                  bloqueado: (date) => isDiaBloqueado(date),
                }}
                modifiersStyles={{
                  bloqueado: {
                    backgroundColor: "hsl(var(--destructive) / 0.2)",
                    color: "hsl(var(--destructive-foreground))",
                  },
                }}
              />
              {selectedDate && (
                <div className="mt-4 w-full space-y-2">
                  <Button
                    onClick={handleBloquearDia}
                    variant={isDiaBloqueado(selectedDate) ? "default" : "destructive"}
                    className="w-full"
                  >
                    {isDiaBloqueado(selectedDate) ? "Desbloquear Dia" : "Bloquear Dia"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>
                {selectedDate ? format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : "Selecione um dia"}
              </CardTitle>
              {selectedDate && !isDiaBloqueado(selectedDate) && (
                <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Novo
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Novo Agendamento</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Horário</Label>
                        <select
                          className="w-full mt-1 px-3 py-2 border rounded-md"
                          value={novoAgendamento.hora}
                          onChange={(e) => setNovoAgendamento({ ...novoAgendamento, hora: e.target.value })}
                        >
                          <option value="">Selecione um horário</option>
                          {gerarHorariosDisponiveis().map((hora) => (
                            <option key={hora} value={hora}>
                              {hora}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <Label>Serviço</Label>
                        <Input
                          value={novoAgendamento.servico}
                          onChange={(e) => setNovoAgendamento({ ...novoAgendamento, servico: e.target.value })}
                          placeholder="Ex: Banho e Tosa"
                        />
                      </div>
                      <div>
                        <Label>Pet</Label>
                        <Input
                          value={novoAgendamento.pet}
                          onChange={(e) => setNovoAgendamento({ ...novoAgendamento, pet: e.target.value })}
                          placeholder="Nome do pet"
                        />
                      </div>
                      <div>
                        <Label>Dono</Label>
                        <Input
                          value={novoAgendamento.dono}
                          onChange={(e) => setNovoAgendamento({ ...novoAgendamento, dono: e.target.value })}
                          placeholder="Nome do dono"
                        />
                      </div>
                      <Button onClick={handleAddAgendamento} className="w-full">
                        Adicionar Agendamento
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </CardHeader>
            <CardContent>
              {selectedDate && isDiaBloqueado(selectedDate) ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Dia bloqueado para atendimentos</p>
                </div>
              ) : agendamentosDoDia.length > 0 ? (
                <div className="space-y-3">
                  {agendamentosDoDia
                    .sort((a, b) => a.hora.localeCompare(b.hora))
                    .map((agendamento) => (
                      <div
                        key={agendamento.id}
                        className="flex items-center justify-between p-4 rounded-lg border bg-card"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-primary" />
                            <span className="font-semibold">{agendamento.hora}</span>
                          </div>
                          <div>
                            <p className="font-medium">{agendamento.servico}</p>
                            <p className="text-sm text-muted-foreground">
                              {agendamento.pet} - {agendamento.dono}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            cancelarAgendamento(agendamento.id);
                            toast({ title: "Agendamento cancelado" });
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    Nenhum agendamento para este dia
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Horários Disponíveis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {gerarHorariosDisponiveis().map((hora) => {
                const temAgendamento = selectedDate && 
                  agendamentosDoDia.some((a) => a.hora === hora);
                
                return (
                  <Badge
                    key={hora}
                    variant={temAgendamento ? "default" : "secondary"}
                    className="px-3 py-1"
                  >
                    {hora}
                  </Badge>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
