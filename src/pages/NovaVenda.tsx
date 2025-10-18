import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/contexts/DataContext";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const servicosDisponiveis = [
  "Banho",
  "Tosa",
  "Banho e Tosa",
  "Vacinação",
  "Consulta",
  "Hidratação",
  "Tosa Higiênica",
];

export default function NovaVenda() {
  const { adicionarVenda } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [servico, setServico] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!descricao || !valor || !servico) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos",
        variant: "destructive",
      });
      return;
    }

    adicionarVenda({
      descricao,
      valor: parseFloat(valor),
      servico,
      data: new Date().toISOString(),
    });

    toast({
      title: "Sucesso",
      description: "Venda cadastrada e aguardando aprovação",
    });

    setDescricao("");
    setValor("");
    setServico("");
    
    setTimeout(() => navigate("/financeiro/aprovar-vendas"), 1000);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Nova Venda</h1>
          <p className="text-muted-foreground mt-2">
            Cadastre uma nova venda para aprovação
          </p>
        </div>

        <Card className="shadow-lg max-w-2xl">
          <CardHeader>
            <CardTitle>Informações da Venda</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Input
                  id="descricao"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Ex: Serviço para Rex - Maria Silva"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="servico">Serviço</Label>
                <Select value={servico} onValueChange={setServico}>
                  <SelectTrigger id="servico">
                    <SelectValue placeholder="Selecione o serviço" />
                  </SelectTrigger>
                  <SelectContent>
                    {servicosDisponiveis.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input
                  id="valor"
                  type="number"
                  step="0.01"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <Button type="submit" className="w-full">
                Cadastrar Venda
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
