import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface Resumo {
  totalReceitas: number;
  totalDespesas: number;
  totalPago: number;
  totalPendente: number;
  saldo: number;
  saldoDisponivel: number;
}

interface DespesaPorCategoria {
  nome: string;
  total: number;
  cor: string;
}

export default function Dashboard() {
  const { session } = useAuth();
  const [mesAtual, setMesAtual] = useState(new Date());
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [despesasPorCategoria, setDespesasPorCategoria] = useState<
    DespesaPorCategoria[]
  >([]);
  const [evolucaoMensal, setEvolucaoMensal] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarDados();
  }, [mesAtual]);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const mes = mesAtual.getMonth() + 1;
      const ano = mesAtual.getFullYear();

      // Buscar resumo
      const { data: resumoData, error: resumoError } = await supabase.rpc(
        'get_resumo_financeiro',
        { p_mes: mes, p_ano: ano }
      ).single();

      if (!resumoError && resumoData) {
        setResumo(resumoData);
      } else {
        // Fallback: calcular manualmente
        await calcularResumoManual(mes, ano);
      }

      // Buscar despesas por categoria
      await carregarDespesasPorCategoria(mes, ano);

      // Buscar evolução mensal
      await carregarEvolucaoMensal();
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const calcularResumoManual = async (mes: number, ano: number) => {
    const startDate = format(
      startOfMonth(new Date(ano, mes - 1)),
      'yyyy-MM-dd'
    );
    const endDate = format(endOfMonth(new Date(ano, mes - 1)), 'yyyy-MM-dd');

    // Buscar receitas
    const { data: receitas } = await supabase
      .from('receitas')
      .select('valor')
      .gte('data_recebimento', startDate)
      .lte('data_recebimento', endDate);

    // Buscar contas
    const { data: contas } = await supabase
      .from('contas_pagar')
      .select('valor, situacao')
      .gte('data_vencimento', startDate)
      .lte('data_vencimento', endDate);

    const totalReceitas =
      receitas?.reduce((sum, r) => sum + Number(r.valor), 0) || 0;
    const totalDespesas =
      contas?.reduce((sum, c) => sum + Number(c.valor), 0) || 0;
    const totalPago =
      contas
        ?.filter((c) => c.situacao === 'PAGO')
        .reduce((sum, c) => sum + Number(c.valor), 0) || 0;
    const totalPendente =
      contas
        ?.filter((c) => c.situacao === 'PENDENTE' || c.situacao === 'ATRASADO')
        .reduce((sum, c) => sum + Number(c.valor), 0) || 0;

    setResumo({
      totalReceitas,
      totalDespesas,
      totalPago,
      totalPendente,
      saldo: totalReceitas - totalDespesas,
      saldoDisponivel: totalReceitas - totalPago,
    });
  };

  const carregarDespesasPorCategoria = async (mes: number, ano: number) => {
    const startDate = format(
      startOfMonth(new Date(ano, mes - 1)),
      'yyyy-MM-dd'
    );
    const endDate = format(endOfMonth(new Date(ano, mes - 1)), 'yyyy-MM-dd');

    const { data } = await supabase
      .from('contas_pagar')
      .select('valor, categoria_id, categorias(nome, cor)')
      .gte('data_vencimento', startDate)
      .lte('data_vencimento', endDate);

    if (data) {
      const grouped = data.reduce((acc: any, item: any) => {
        const categoria = item.categorias?.nome || 'Sem categoria';
        const cor = item.categorias?.cor || '#94a3b8';

        if (!acc[categoria]) {
          acc[categoria] = { nome: categoria, total: 0, cor };
        }
        acc[categoria].total += Number(item.valor);
        return acc;
      }, {});

      setDespesasPorCategoria(Object.values(grouped));
    }
  };

  const carregarEvolucaoMensal = async () => {
    const meses = [];
    const hoje = new Date();

    for (let i = 5; i >= 0; i--) {
      const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const mes = data.getMonth() + 1;
      const ano = data.getFullYear();

      const startDate = format(startOfMonth(data), 'yyyy-MM-dd');
      const endDate = format(endOfMonth(data), 'yyyy-MM-dd');

      const { data: receitas } = await supabase
        .from('receitas')
        .select('valor')
        .gte('data_recebimento', startDate)
        .lte('data_recebimento', endDate);

      const { data: despesas } = await supabase
        .from('contas_pagar')
        .select('valor')
        .gte('data_vencimento', startDate)
        .lte('data_vencimento', endDate);

      const totalReceitas =
        receitas?.reduce((sum, r) => sum + Number(r.valor), 0) || 0;
      const totalDespesas =
        despesas?.reduce((sum, d) => sum + Number(d.valor), 0) || 0;

      meses.push({
        mes: format(data, 'MMM/yy', { locale: ptBR }),
        receitas: totalReceitas,
        despesas: totalDespesas,
      });
    }

    setEvolucaoMensal(meses);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-gray-500" />
          <select
            value={mesAtual.getMonth()}
            onChange={(e) =>
              setMesAtual(
                new Date(mesAtual.getFullYear(), Number(e.target.value))
              )
            }
            className="input py-2"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {format(new Date(2024, i), 'MMMM', { locale: ptBR })}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={mesAtual.getFullYear()}
            onChange={(e) =>
              setMesAtual(new Date(Number(e.target.value), mesAtual.getMonth()))
            }
            className="input py-2 w-24"
          />
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Receitas</p>
              <p className="text-2xl font-bold mt-1">
                {formatCurrency(resumo?.totalReceitas || 0)}
              </p>
            </div>
            <TrendingUp className="w-10 h-10 text-green-100" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-medium">Despesas</p>
              <p className="text-2xl font-bold mt-1">
                {formatCurrency(resumo?.totalDespesas || 0)}
              </p>
            </div>
            <TrendingDown className="w-10 h-10 text-red-100" />
          </div>
        </div>

        <div
          className={`card bg-gradient-to-br ${
            (resumo?.saldo || 0) >= 0
              ? 'from-blue-500 to-blue-600'
              : 'from-orange-500 to-orange-600'
          } text-white`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/90 text-sm font-medium">Saldo</p>
              <p className="text-2xl font-bold mt-1">
                {formatCurrency(resumo?.saldo || 0)}
              </p>
            </div>
            <DollarSign className="w-10 h-10 text-white/90" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm font-medium">Pendente</p>
              <p className="text-2xl font-bold mt-1">
                {formatCurrency(resumo?.totalPendente || 0)}
              </p>
            </div>
            <AlertCircle className="w-10 h-10 text-yellow-100" />
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evolução mensal */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Evolução Mensal
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={evolucaoMensal}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Line
                type="monotone"
                dataKey="receitas"
                stroke="#22c55e"
                name="Receitas"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="despesas"
                stroke="#ef4444"
                name="Despesas"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Despesas por categoria */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Despesas por Categoria
          </h2>
          {despesasPorCategoria.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={despesasPorCategoria}
                  dataKey="total"
                  nameKey="nome"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => `${entry.nome}: ${formatCurrency(entry.total)}`}
                >
                  {despesasPorCategoria.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.cor} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              Nenhuma despesa cadastrada neste mês
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

