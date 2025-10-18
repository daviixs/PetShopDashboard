import { Layout } from "@/components/Layout";
import { DashboardCard } from "@/components/DashboardCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowUpCircle, ArrowDownCircle, TrendingUp, Wallet, Plus } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function Financeiro() {
  const { contasPagar, adicionarContaPagar, marcarContaComoPaga, getVendasAprovadas, getLucroMesAtual } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [showForm, setShowForm] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [vencimento, setVencimento] = useState("");

  const vendasAprovadas = getVendasAprovadas();
  const lucroMes = getLucroMesAtual();
  
  const contasReceber = vendasAprovadas
    .filter((v) => {
      const dataVenda = new Date(v.data);
      const mesAtual = new Date().getMonth();
      return dataVenda.getMonth() === mesAtual;
    })
    .map((v) => ({
      descricao: v.descricao,
      valor: `R$ ${v.valor.toFixed(2).replace(".", ",")}`,
      vencimento: new Date(v.data).toLocaleDateString("pt-BR"),
      status: "recebido" as const,
    }));

  const totalContasPagar = contasPagar
    .filter((c) => c.status === "pendente")
    .reduce((acc, c) => acc + c.valor, 0);

  const totalContasReceber = vendasAprovadas
    .filter((v) => {
      const mesAtual = new Date().getMonth();
      return new Date(v.data).getMonth() === mesAtual;
    })
    .reduce((acc, v) => acc + v.valor, 0);

  const fluxoCaixaData = Array.from({ length: 6 }, (_, i) => {
    const data = new Date();
    data.setMonth(data.getMonth() - (5 - i));
    const mes = data.toLocaleDateString("pt-BR", { month: "short" });
    
    const entrada = vendasAprovadas
      .filter((v) => {
        const dataVenda = new Date(v.data);
        return (
          dataVenda.getMonth() === data.getMonth() &&
          dataVenda.getFullYear() === data.getFullYear()
        );
      })
      .reduce((acc, v) => acc + v.valor, 0);
    
    const saida = contasPagar
      .filter((c) => {
        const dataVenc = new Date(c.vencimento);
        return (
          dataVenc.getMonth() === data.getMonth() &&
          dataVenc.getFullYear() === data.getFullYear() &&
          c.status === "pago"
        );
      })
      .reduce((acc, c) => acc + c.valor, 0);

    return { mes, entrada, saida };
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!descricao || !valor || !vencimento) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos",
        variant: "destructive",
      });
      return;
    }

    adicionarContaPagar({
      descricao,
      valor: parseFloat(valor),
      vencimento,
      status: "pendente",
    });

    toast({
      title: "Sucesso",
      description: "Conta a pagar adicionada",
    });

    setDescricao("");
    setValor("");
    setVencimento("");
    setShowForm(false);
  };
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Financeiro</h1>
            <p className="text-muted-foreground mt-2">
              Controle financeiro e fluxo de caixa
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate("/financeiro/nova-venda")}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Venda
            </Button>
            <Button variant="outline" onClick={() => navigate("/financeiro/aprovar-vendas")}>
              Aprovar Vendas
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            title="Contas a Receber"
            value={`R$ ${totalContasReceber.toFixed(2).replace(".", ",")}`}
            icon={ArrowUpCircle}
          />
          <DashboardCard
            title="Contas a Pagar"
            value={`R$ ${totalContasPagar.toFixed(2).replace(".", ",")}`}
            icon={ArrowDownCircle}
          />
          <DashboardCard
            title="Lucro do Mês"
            value={`R$ ${lucroMes.toFixed(2).replace(".", ",")}`}
            icon={TrendingUp}
          />
          <DashboardCard
            title="Saldo"
            value={`R$ ${(totalContasReceber - totalContasPagar).toFixed(2).replace(".", ",")}`}
            icon={Wallet}
          />
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Projeção de Fluxo de Caixa</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={fluxoCaixaData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="entrada"
                  name="Entradas"
                  stroke="hsl(var(--success))"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="saida"
                  name="Saídas"
                  stroke="hsl(var(--destructive))"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Contas a Pagar</CardTitle>
              <Button size="sm" onClick={() => setShowForm(!showForm)}>
                <Plus className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {showForm && (
                <form onSubmit={handleSubmit} className="space-y-3 mb-4 p-4 border border-border rounded-lg">
                  <div className="space-y-2">
                    <Label htmlFor="descricao-pagar">Descrição</Label>
                    <Input
                      id="descricao-pagar"
                      value={descricao}
                      onChange={(e) => setDescricao(e.target.value)}
                      placeholder="Ex: Fornecedor de Rações"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="valor-pagar">Valor (R$)</Label>
                      <Input
                        id="valor-pagar"
                        type="number"
                        step="0.01"
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="vencimento">Vencimento</Label>
                      <Input
                        id="vencimento"
                        type="date"
                        value={vencimento}
                        onChange={(e) => setVencimento(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button type="submit" size="sm" className="w-full">
                    Adicionar
                  </Button>
                </form>
              )}
              <div className="space-y-4">
                {contasPagar.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhuma conta a pagar cadastrada
                  </p>
                ) : (
                  contasPagar.map((conta) => (
                    <div
                      key={conta.id}
                      className="flex items-center justify-between rounded-lg border border-border p-4"
                    >
                      <div className="space-y-1 flex-1">
                        <p className="font-medium text-foreground">{conta.descricao}</p>
                        <p className="text-sm text-muted-foreground">
                          Vencimento: {new Date(conta.vencimento).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-semibold text-foreground">
                          R$ {conta.valor.toFixed(2).replace(".", ",")}
                        </p>
                        {conta.status === "pendente" ? (
                          <Button
                            size="sm"
                            onClick={() => {
                              marcarContaComoPaga(conta.id);
                              toast({ title: "Conta marcada como paga" });
                            }}
                          >
                            Pagar
                          </Button>
                        ) : (
                          <Badge variant="secondary">Pago</Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Contas a Receber (Vendas Aprovadas)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contasReceber.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhuma venda aprovada no mês atual
                  </p>
                ) : (
                  contasReceber.map((conta, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border border-border p-4"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">{conta.descricao}</p>
                        <p className="text-sm text-muted-foreground">
                          Data: {conta.vencimento}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">{conta.valor}</p>
                        <Badge variant="secondary" className="mt-1">
                          Recebido
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
