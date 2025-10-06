import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Conta {
  id: string;
  descricao: string;
  valor: number;
  data_vencimento: string;
  situacao: 'PAGO' | 'PENDENTE' | 'ATRASADO';
  categoria_id?: string;
  categorias?: { nome: string; cor: string };
  observacoes?: string;
}

interface Categoria {
  id: string;
  nome: string;
  cor: string;
}

export default function ContasPagar() {
  const [contas, setContas] = useState<Conta[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingConta, setEditingConta] = useState<Conta | null>(null);
  const [mesAtual, setMesAtual] = useState(new Date());

  const [formData, setFormData] = useState({
    descricao: '',
    valor: '',
    data_vencimento: format(new Date(), 'yyyy-MM-dd'),
    situacao: 'PENDENTE' as const,
    categoria_id: '',
    observacoes: '',
  });

  useEffect(() => {
    carregarContas();
    carregarCategorias();
  }, [mesAtual]);

  const carregarContas = async () => {
    try {
      setLoading(true);
      const mes = mesAtual.getMonth() + 1;
      const ano = mesAtual.getFullYear();
      const startDate = `${ano}-${String(mes).padStart(2, '0')}-01`;
      const endDate = `${ano}-${String(mes).padStart(2, '0')}-31`;

      const { data, error } = await supabase
        .from('contas_pagar')
        .select('*, categorias(nome, cor)')
        .gte('data_vencimento', startDate)
        .lte('data_vencimento', endDate)
        .order('data_vencimento', { ascending: true });

      if (error) throw error;
      setContas(data || []);
    } catch (error) {
      console.error('Erro ao carregar contas:', error);
    } finally {
      setLoading(false);
    }
  };

  const carregarCategorias = async () => {
    const { data } = await supabase
      .from('categorias')
      .select('*')
      .eq('tipo', 'despesa')
      .order('nome');

    setCategorias(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const dados = {
        descricao: formData.descricao,
        valor: parseFloat(formData.valor),
        data_vencimento: formData.data_vencimento,
        situacao: formData.situacao,
        categoria_id: formData.categoria_id || null,
        observacoes: formData.observacoes,
      };

      if (editingConta) {
        const { error } = await supabase
          .from('contas_pagar')
          .update(dados)
          .eq('id', editingConta.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('contas_pagar').insert([dados]);
        if (error) throw error;
      }

      setShowModal(false);
      resetForm();
      carregarContas();
    } catch (error) {
      console.error('Erro ao salvar conta:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta conta?')) return;

    try {
      const { error } = await supabase.from('contas_pagar').delete().eq('id', id);
      if (error) throw error;
      carregarContas();
    } catch (error) {
      console.error('Erro ao deletar conta:', error);
    }
  };

  const togglePago = async (conta: Conta) => {
    try {
      const novaSituacao = conta.situacao === 'PAGO' ? 'PENDENTE' : 'PAGO';
      const { error } = await supabase
        .from('contas_pagar')
        .update({ situacao: novaSituacao })
        .eq('id', conta.id);

      if (error) throw error;
      carregarContas();
    } catch (error) {
      console.error('Erro ao atualizar situação:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      descricao: '',
      valor: '',
      data_vencimento: format(new Date(), 'yyyy-MM-dd'),
      situacao: 'PENDENTE',
      categoria_id: '',
      observacoes: '',
    });
    setEditingConta(null);
  };

  const openEditModal = (conta: Conta) => {
    setEditingConta(conta);
    setFormData({
      descricao: conta.descricao,
      valor: conta.valor.toString(),
      data_vencimento: conta.data_vencimento,
      situacao: conta.situacao,
      categoria_id: conta.categoria_id || '',
      observacoes: conta.observacoes || '',
    });
    setShowModal(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const totalContas = contas.reduce((sum, conta) => sum + Number(conta.valor), 0);
  const totalPago = contas
    .filter((c) => c.situacao === 'PAGO')
    .reduce((sum, c) => sum + Number(c.valor), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Contas a Pagar
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Total: {formatCurrency(totalContas)} | Pago: {formatCurrency(totalPago)}
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="btn btn-primary mt-4 sm:mt-0"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nova Conta
        </button>
      </div>

      {/* Filtro de mês */}
      <div className="card">
        <div className="flex items-center space-x-2">
          <select
            value={mesAtual.getMonth()}
            onChange={(e) =>
              setMesAtual(new Date(mesAtual.getFullYear(), Number(e.target.value)))
            }
            className="input"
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
            className="input w-32"
          />
        </div>
      </div>

      {/* Lista de contas */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : contas.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Nenhuma conta cadastrada neste mês
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Descrição
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Categoria
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Vencimento
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Valor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {contas.map((conta) => (
                  <tr key={conta.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => togglePago(conta)}
                        className={`p-2 rounded-full ${
                          conta.situacao === 'PAGO'
                            ? 'bg-green-100 text-green-600'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {conta.descricao}
                      </div>
                      {conta.observacoes && (
                        <div className="text-xs text-gray-500">
                          {conta.observacoes}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {conta.categorias && (
                        <span
                          className="px-2 py-1 text-xs rounded-full text-white"
                          style={{ backgroundColor: conta.categorias.cor }}
                        >
                          {conta.categorias.nome}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(new Date(conta.data_vencimento), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {formatCurrency(conta.valor)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openEditModal(conta)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(conta.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75"
              onClick={() => setShowModal(false)}
            ></div>
            <div className="relative bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {editingConta ? 'Editar Conta' : 'Nova Conta'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Descrição
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.descricao}
                    onChange={(e) =>
                      setFormData({ ...formData, descricao: e.target.value })
                    }
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Valor
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.valor}
                    onChange={(e) =>
                      setFormData({ ...formData, valor: e.target.value })
                    }
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Data de Vencimento
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.data_vencimento}
                    onChange={(e) =>
                      setFormData({ ...formData, data_vencimento: e.target.value })
                    }
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Categoria
                  </label>
                  <select
                    value={formData.categoria_id}
                    onChange={(e) =>
                      setFormData({ ...formData, categoria_id: e.target.value })
                    }
                    className="input"
                  >
                    <option value="">Sem categoria</option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Situação
                  </label>
                  <select
                    value={formData.situacao}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        situacao: e.target.value as any,
                      })
                    }
                    className="input"
                  >
                    <option value="PENDENTE">Pendente</option>
                    <option value="PAGO">Pago</option>
                    <option value="ATRASADO">Atrasado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Observações
                  </label>
                  <textarea
                    value={formData.observacoes}
                    onChange={(e) =>
                      setFormData({ ...formData, observacoes: e.target.value })
                    }
                    className="input"
                    rows={3}
                  ></textarea>
                </div>
                <div className="flex space-x-3">
                  <button type="submit" className="btn btn-primary flex-1">
                    Salvar
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary flex-1"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

