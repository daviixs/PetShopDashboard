import { Layout } from "@/components/Layout";
import { DashboardCard } from "@/components/DashboardCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, ShoppingCart, PawPrint } from "lucide-react";
import { useData } from "@/contexts/DataContext";
import { Badge } from "@/components/ui/badge";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function Dashboard() {
  const { getLucroMesAtual, getVendasAprovadas, getServicosRealizados, pets } = useData();
  
  const lucroMes = getLucroMesAtual();
  const vendasAprovadas = getVendasAprovadas();
  
  const mesAtual = new Date().getMonth();
  const anoAtual = new Date().getFullYear();
  
  const vendasDoMes = vendasAprovadas.filter((v) => {
    const dataVenda = new Date(v.data);
    return dataVenda.getMonth() === mesAtual && dataVenda.getFullYear() === anoAtual;
  });
  
  const totalVendasMes = vendasDoMes.reduce((acc, v) => acc + v.valor, 0);
  const transacoes = vendasAprovadas.length;
  const petsAtendidos = pets.length;
  
  const servicosRealizados = getServicosRealizados();
  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Visão geral do seu petshop
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            title="Vendas do Mês"
            value={`R$ ${totalVendasMes.toFixed(2).replace(".", ",")}`}
            icon={DollarSign}
          />
          <DashboardCard
            title="Transações"
            value={transacoes.toString()}
            icon={ShoppingCart}
          />
          <DashboardCard
            title="Lucro do Mês"
            value={`R$ ${lucroMes.toFixed(2).replace(".", ",")}`}
            icon={TrendingUp}
          />
          <DashboardCard
            title="Pets Atendidos"
            value={petsAtendidos.toString()}
            icon={PawPrint}
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Serviços Mais Vendidos</CardTitle>
            </CardHeader>
            <CardContent>
              {servicosRealizados.length > 0 ? (
                <div className="space-y-4">
                  {servicosRealizados.map((servico, index) => (
                    <div
                      key={servico.name}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{servico.name}</p>
                          <p className="text-sm text-muted-foreground">{servico.revenue}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-lg font-semibold">
                        {servico.count}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-muted-foreground">
                    Nenhum serviço realizado ainda. Cadastre atendimentos para ver estatísticas.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Gráfico de Serviços</CardTitle>
            </CardHeader>
            <CardContent>
              {servicosRealizados.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={servicosRealizados}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "var(--radius)",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="count" name="Quantidade" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-muted-foreground">
                    Nenhum serviço realizado ainda.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
