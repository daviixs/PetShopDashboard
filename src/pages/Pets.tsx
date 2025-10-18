import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { useData } from "@/contexts/DataContext";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Pets() {
  const { pets, adicionarPet, getDistribuicaoEspecies, getRacasPopulares } = useData();
  const { toast } = useToast();
  
  const [showForm, setShowForm] = useState(false);
  const [nome, setNome] = useState("");
  const [especie, setEspecie] = useState("");
  const [raca, setRaca] = useState("");
  const [idade, setIdade] = useState("");
  const [dono, setDono] = useState("");

  const distribuicaoEspecies = getDistribuicaoEspecies();
  const racasPopulares = getRacasPopulares();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nome || !especie || !raca || !idade || !dono) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos",
        variant: "destructive",
      });
      return;
    }

    adicionarPet({ nome, especie, raca, idade, dono });
    
    toast({
      title: "Sucesso",
      description: "Pet cadastrado com sucesso",
    });

    setNome("");
    setEspecie("");
    setRaca("");
    setIdade("");
    setDono("");
    setShowForm(false);
  };
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Pets</h1>
            <p className="text-muted-foreground mt-2">
              Gerenciamento e estatísticas dos pets atendidos
            </p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancelar" : "Adicionar Pet"}
          </Button>
        </div>

        {showForm && (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Novo Pet</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome</Label>
                    <Input
                      id="nome"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Nome do pet"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="especie">Espécie</Label>
                    <Input
                      id="especie"
                      value={especie}
                      onChange={(e) => setEspecie(e.target.value)}
                      placeholder="Ex: Cão, Gato"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="raca">Raça</Label>
                    <Input
                      id="raca"
                      value={raca}
                      onChange={(e) => setRaca(e.target.value)}
                      placeholder="Raça do pet"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="idade">Idade</Label>
                    <Input
                      id="idade"
                      value={idade}
                      onChange={(e) => setIdade(e.target.value)}
                      placeholder="Ex: 3 anos"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="dono">Dono</Label>
                    <Input
                      id="dono"
                      value={dono}
                      onChange={(e) => setDono(e.target.value)}
                      placeholder="Nome do proprietário"
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Cadastrar Pet
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {distribuicaoEspecies.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Distribuição por Espécie</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={distribuicaoEspecies}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {distribuicaoEspecies.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "var(--radius)",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {racasPopulares.length > 0 && (
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle>Raças Mais Comuns</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {racasPopulares.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/10 text-sm font-bold text-secondary">
                            {index + 1}
                          </div>
                          <span className="font-medium text-foreground">{item.raca}</span>
                        </div>
                        <Badge variant="secondary">{item.quantidade} pets</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ) : null}

        {pets.length > 0 ? (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Todos os Pets ({pets.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pets.map((pet) => (
                  <div
                    key={pet.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4 transition-all hover:shadow-md"
                  >
                    <div className="space-y-1">
                      <h3 className="font-semibold text-foreground">{pet.nome}</h3>
                      <p className="text-sm text-muted-foreground">
                        {pet.especie} • {pet.raca} • {pet.idade}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Dono: {pet.dono}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-lg">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Nenhum pet cadastrado ainda. Clique em "Adicionar Pet" para começar.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
