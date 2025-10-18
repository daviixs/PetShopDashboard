import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { Check, X } from "lucide-react";

export default function AprovarAtendimento() {
  const { getVendasPendentes, aprovarVenda, rejeitarVenda } = useData();
  const { toast } = useToast();
  const atendimentosPendentes = getVendasPendentes();

  const handleAprovar = (id: string) => {
    aprovarVenda(id);
    toast({
      title: "Atendimento aprovado",
      description: "O atendimento foi aprovado e adicionado ao lucro do mês",
    });
  };

  const handleRejeitar = (id: string) => {
    rejeitarVenda(id);
    toast({
      title: "Atendimento rejeitado",
      description: "O atendimento foi removido da lista",
      variant: "destructive",
    });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Aprovar Atendimento</h1>
          <p className="text-muted-foreground mt-2">
            Aprove ou rejeite atendimentos pendentes de banho, tosa, vacinação e outros serviços
          </p>
        </div>

        {atendimentosPendentes.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Nenhum atendimento pendente de aprovação
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Atendimentos Pendentes ({atendimentosPendentes.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {atendimentosPendentes.map((atendimento) => (
                  <div
                    key={atendimento.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4"
                  >
                    <div className="space-y-1 flex-1">
                      <p className="font-medium text-foreground">
                        {atendimento.descricao}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{atendimento.servico}</Badge>
                        <p className="text-sm text-muted-foreground">
                          {new Date(atendimento.data).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-lg font-semibold text-foreground mr-4">
                        R$ {atendimento.valor.toFixed(2).replace(".", ",")}
                      </p>
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => handleAprovar(atendimento.id)}
                        className="gap-2"
                      >
                        <Check className="h-4 w-4" />
                        Aprovar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejeitar(atendimento.id)}
                        className="gap-2"
                      >
                        <X className="h-4 w-4" />
                        Rejeitar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
