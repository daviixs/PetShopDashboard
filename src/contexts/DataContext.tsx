import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface Venda {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  status: "pendente" | "aprovada" | "rejeitada";
  servico?: string;
}

export interface Pet {
  id: string;
  nome: string;
  especie: string;
  raca: string;
  idade: string;
  dono: string;
}

export interface ContaPagar {
  id: string;
  descricao: string;
  valor: number;
  vencimento: string;
  status: "pendente" | "pago";
}

export interface Agendamento {
  id: string;
  data: string;
  hora: string;
  servico: string;
  pet: string;
  dono: string;
  status: "confirmado" | "cancelado";
}

export interface ConfiguracaoAgenda {
  intervaloMinutos: number;
  horaInicio: string;
  horaFim: string;
  diasBloqueados: string[];
}

interface DataContextType {
  vendas: Venda[];
  pets: Pet[];
  contasPagar: ContaPagar[];
  agendamentos: Agendamento[];
  configuracaoAgenda: ConfiguracaoAgenda;
  adicionarVenda: (venda: Omit<Venda, "id" | "status">) => void;
  aprovarVenda: (id: string) => void;
  rejeitarVenda: (id: string) => void;
  adicionarPet: (pet: Omit<Pet, "id">) => void;
  adicionarContaPagar: (conta: Omit<ContaPagar, "id">) => void;
  marcarContaComoPaga: (id: string) => void;
  adicionarAgendamento: (agendamento: Omit<Agendamento, "id" | "status">) => void;
  cancelarAgendamento: (id: string) => void;
  bloquearDia: (data: string) => void;
  desbloquearDia: (data: string) => void;
  atualizarConfiguracao: (config: Partial<ConfiguracaoAgenda>) => void;
  getAgendamentosDoDia: (data: string) => Agendamento[];
  getVendasPendentes: () => Venda[];
  getVendasAprovadas: () => Venda[];
  getLucroMesAtual: () => number;
  getServicosRealizados: () => { name: string; count: number; revenue: string }[];
  getDistribuicaoEspecies: () => { name: string; value: number; color: string }[];
  getRacasPopulares: () => { raca: string; quantidade: number }[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  VENDAS: "petdash_vendas",
  PETS: "petdash_pets",
  CONTAS_PAGAR: "petdash_contas_pagar",
  AGENDAMENTOS: "petdash_agendamentos",
  CONFIGURACAO_AGENDA: "petdash_config_agenda",
};

const MOCK_VENDAS: Venda[] = [
  { id: "1", descricao: "Banho e Tosa - Rex", valor: 150.00, data: "2025-10-15", status: "aprovada", servico: "Banho e Tosa" },
  { id: "2", descricao: "Vacinação - Luna", valor: 80.00, data: "2025-10-14", status: "aprovada", servico: "Vacinação" },
  { id: "3", descricao: "Banho - Thor", valor: 60.00, data: "2025-10-13", status: "pendente", servico: "Banho" },
  { id: "4", descricao: "Tosa - Mel", valor: 90.00, data: "2025-10-12", status: "aprovada", servico: "Tosa" },
  { id: "5", descricao: "Banho e Tosa - Bolt", valor: 150.00, data: "2025-10-10", status: "aprovada", servico: "Banho e Tosa" },
  { id: "6", descricao: "Consulta - Nina", valor: 120.00, data: "2025-10-08", status: "pendente", servico: "Consulta" },
  { id: "7", descricao: "Banho - Max", valor: 60.00, data: "2025-09-20", status: "aprovada", servico: "Banho" },
  { id: "8", descricao: "Vacinação - Bob", valor: 80.00, data: "2025-09-15", status: "aprovada", servico: "Vacinação" },
];

const MOCK_PETS: Pet[] = [
  { id: "1", nome: "Rex", especie: "Cachorro", raca: "Golden Retriever", idade: "3 anos", dono: "João Silva" },
  { id: "2", nome: "Luna", especie: "Cachorro", raca: "Poodle", idade: "2 anos", dono: "Maria Santos" },
  { id: "3", nome: "Thor", especie: "Cachorro", raca: "Labrador", idade: "5 anos", dono: "Pedro Costa" },
  { id: "4", nome: "Mel", especie: "Gato", raca: "Siamês", idade: "1 ano", dono: "Ana Lima" },
  { id: "5", nome: "Bolt", especie: "Cachorro", raca: "Pastor Alemão", idade: "4 anos", dono: "Carlos Souza" },
  { id: "6", nome: "Nina", especie: "Gato", raca: "Persa", idade: "2 anos", dono: "Beatriz Alves" },
  { id: "7", nome: "Max", especie: "Cachorro", raca: "Bulldog", idade: "3 anos", dono: "Fernando Oliveira" },
  { id: "8", nome: "Bob", especie: "Cachorro", raca: "Beagle", idade: "1 ano", dono: "Julia Martins" },
  { id: "9", nome: "Mimi", especie: "Gato", raca: "Vira-lata", idade: "2 anos", dono: "Lucas Pereira" },
  { id: "10", nome: "Spike", especie: "Cachorro", raca: "Pitbull", idade: "6 anos", dono: "Rafaela Castro" },
];

const MOCK_CONTAS_PAGAR: ContaPagar[] = [
  { id: "1", descricao: "Fornecedor de Rações", valor: 1200.00, vencimento: "2025-10-25", status: "pendente" },
  { id: "2", descricao: "Aluguel do Espaço", valor: 2000.00, vencimento: "2025-10-30", status: "pendente" },
  { id: "3", descricao: "Produtos de Higiene", valor: 450.00, vencimento: "2025-09-15", status: "pago" },
  { id: "4", descricao: "Energia Elétrica", valor: 380.00, vencimento: "2025-10-20", status: "pendente" },
];

const MOCK_AGENDAMENTOS: Agendamento[] = [
  { id: "1", data: "2025-10-17", hora: "09:00", servico: "Banho e Tosa", pet: "Rex", dono: "João Silva", status: "confirmado" },
  { id: "2", data: "2025-10-17", hora: "10:00", servico: "Banho", pet: "Luna", dono: "Maria Santos", status: "confirmado" },
  { id: "3", data: "2025-10-17", hora: "14:00", servico: "Tosa", pet: "Thor", dono: "Pedro Costa", status: "confirmado" },
  { id: "4", data: "2025-10-18", hora: "09:00", servico: "Vacinação", pet: "Mel", dono: "Ana Lima", status: "confirmado" },
  { id: "5", data: "2025-10-18", hora: "11:00", servico: "Consulta", pet: "Bolt", dono: "Carlos Souza", status: "confirmado" },
];

const DEFAULT_CONFIG_AGENDA: ConfiguracaoAgenda = {
  intervaloMinutos: 60,
  horaInicio: "08:00",
  horaFim: "18:00",
  diasBloqueados: [],
};

export function DataProvider({ children }: { children: ReactNode }) {
  const [vendas, setVendas] = useState<Venda[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.VENDAS);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.length > 0 ? parsed : MOCK_VENDAS;
    }
    return MOCK_VENDAS;
  });

  const [pets, setPets] = useState<Pet[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.PETS);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.length > 0 ? parsed : MOCK_PETS;
    }
    return MOCK_PETS;
  });

  const [contasPagar, setContasPagar] = useState<ContaPagar[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CONTAS_PAGAR);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.length > 0 ? parsed : MOCK_CONTAS_PAGAR;
    }
    return MOCK_CONTAS_PAGAR;
  });

  const [agendamentos, setAgendamentos] = useState<Agendamento[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.AGENDAMENTOS);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.length > 0 ? parsed : MOCK_AGENDAMENTOS;
    }
    return MOCK_AGENDAMENTOS;
  });

  const [configuracaoAgenda, setConfiguracaoAgenda] = useState<ConfiguracaoAgenda>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.CONFIGURACAO_AGENDA);
    return stored ? JSON.parse(stored) : DEFAULT_CONFIG_AGENDA;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VENDAS, JSON.stringify(vendas));
  }, [vendas]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PETS, JSON.stringify(pets));
  }, [pets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONTAS_PAGAR, JSON.stringify(contasPagar));
  }, [contasPagar]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AGENDAMENTOS, JSON.stringify(agendamentos));
  }, [agendamentos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONFIGURACAO_AGENDA, JSON.stringify(configuracaoAgenda));
  }, [configuracaoAgenda]);

  const adicionarVenda = (venda: Omit<Venda, "id" | "status">) => {
    const novaVenda: Venda = {
      ...venda,
      id: Date.now().toString(),
      status: "pendente",
    };
    setVendas((prev) => [...prev, novaVenda]);
  };

  const aprovarVenda = (id: string) => {
    setVendas((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: "aprovada" as const } : v))
    );
  };

  const rejeitarVenda = (id: string) => {
    setVendas((prev) => prev.filter((v) => v.id !== id));
  };

  const adicionarPet = (pet: Omit<Pet, "id">) => {
    const novoPet: Pet = {
      ...pet,
      id: Date.now().toString(),
    };
    setPets((prev) => [...prev, novoPet]);
  };

  const adicionarContaPagar = (conta: Omit<ContaPagar, "id">) => {
    const novaConta: ContaPagar = {
      ...conta,
      id: Date.now().toString(),
    };
    setContasPagar((prev) => [...prev, novaConta]);
  };

  const marcarContaComoPaga = (id: string) => {
    setContasPagar((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "pago" as const } : c))
    );
  };

  const adicionarAgendamento = (agendamento: Omit<Agendamento, "id" | "status">) => {
    const novoAgendamento: Agendamento = {
      ...agendamento,
      id: Date.now().toString(),
      status: "confirmado",
    };
    setAgendamentos((prev) => [...prev, novoAgendamento]);
  };

  const cancelarAgendamento = (id: string) => {
    setAgendamentos((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "cancelado" as const } : a))
    );
  };

  const bloquearDia = (data: string) => {
    setConfiguracaoAgenda((prev) => ({
      ...prev,
      diasBloqueados: [...prev.diasBloqueados, data],
    }));
  };

  const desbloquearDia = (data: string) => {
    setConfiguracaoAgenda((prev) => ({
      ...prev,
      diasBloqueados: prev.diasBloqueados.filter((d) => d !== data),
    }));
  };

  const atualizarConfiguracao = (config: Partial<ConfiguracaoAgenda>) => {
    setConfiguracaoAgenda((prev) => ({ ...prev, ...config }));
  };

  const getAgendamentosDoDia = (data: string) => {
    return agendamentos.filter((a) => a.data === data && a.status === "confirmado");
  };

  const getVendasPendentes = () => vendas.filter((v) => v.status === "pendente");

  const getVendasAprovadas = () => vendas.filter((v) => v.status === "aprovada");

  const getLucroMesAtual = () => {
    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();
    
    return vendas
      .filter((v) => {
        const dataVenda = new Date(v.data);
        return (
          v.status === "aprovada" &&
          dataVenda.getMonth() === mesAtual &&
          dataVenda.getFullYear() === anoAtual
        );
      })
      .reduce((acc, v) => acc + v.valor, 0);
  };

  const getServicosRealizados = () => {
    const servicosMap = new Map<string, { count: number; total: number }>();
    
    vendas
      .filter((v) => v.status === "aprovada" && v.servico)
      .forEach((v) => {
        const servico = v.servico!;
        const current = servicosMap.get(servico) || { count: 0, total: 0 };
        servicosMap.set(servico, {
          count: current.count + 1,
          total: current.total + v.valor,
        });
      });

    return Array.from(servicosMap.entries())
      .map(([name, data]) => ({
        name,
        count: data.count,
        revenue: `R$ ${data.total.toFixed(2).replace(".", ",")}`,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  const getDistribuicaoEspecies = () => {
    const especiesMap = new Map<string, number>();
    
    pets.forEach((pet) => {
      especiesMap.set(pet.especie, (especiesMap.get(pet.especie) || 0) + 1);
    });

    const cores = [
      "hsl(var(--primary))",
      "hsl(var(--secondary))",
      "hsl(var(--accent))",
      "hsl(var(--muted))",
    ];

    return Array.from(especiesMap.entries()).map(([name, value], index) => ({
      name,
      value,
      color: cores[index % cores.length],
    }));
  };

  const getRacasPopulares = () => {
    const racasMap = new Map<string, number>();
    
    pets.forEach((pet) => {
      racasMap.set(pet.raca, (racasMap.get(pet.raca) || 0) + 1);
    });

    return Array.from(racasMap.entries())
      .map(([raca, quantidade]) => ({ raca, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 5);
  };

  return (
    <DataContext.Provider
      value={{
        vendas,
        pets,
        contasPagar,
        agendamentos,
        configuracaoAgenda,
        adicionarVenda,
        aprovarVenda,
        rejeitarVenda,
        adicionarPet,
        adicionarContaPagar,
        marcarContaComoPaga,
        adicionarAgendamento,
        cancelarAgendamento,
        bloquearDia,
        desbloquearDia,
        atualizarConfiguracao,
        getAgendamentosDoDia,
        getVendasPendentes,
        getVendasAprovadas,
        getLucroMesAtual,
        getServicosRealizados,
        getDistribuicaoEspecies,
        getRacasPopulares,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider");
  }
  return context;
}
