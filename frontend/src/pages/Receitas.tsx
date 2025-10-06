import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Receita {
  id: string;
  descricao: string;
  valor: number;
  data_recebimento: string;
  categoria_id?: string;
  categorias?: { nome: string; cor: string };
  observacoes?: string;
}

interface Categoria {
  id: string;
  nome: string;
  cor: string;
}

export default function Receitas() {
  const [receitas, setReceitas] = useState<Receita[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReceita, setEditingReceita] = useState<Receita | null>(null);
  const [mesAtual, setMesAtual] = useState(new Date());

  const [formData, setFormData] = useState({
    descricao: '',
    valor: '',
    data_recebimento: format(new Date(), 'yyyy-MM-dd'),
    categoria_id: '',
    observacoes: '',
  });

  useEffect(() => {
    carregarReceitas();
    carregarCategorias();
  }, [mesAtual]);

  const carregarReceitas = async () => {
    try {
      setLoading(true);
      const mes = mesAtual.getMonth() + 1;
      const ano = mesAtual.getFullYear();
      const startDate = `${ano}-${String(mes).padStart(2, '0')}-01`;
      const endDate = `${ano}-${String(mes).padStart(2, '0')}-31`;

      const { data, error } = await supabase
        .from('receitas')
        .select('*, categorias(nome, cor)')
        .gte('data_recebimento', startDate)
        .lte('data_recebimento', endDate)
        .order('data_recebimento', { ascending: true });

      if (error) throw error;
      setReceitas(data || []);
    } catch (error) {
      console.error('Erro ao carregar receitas:', error);
    } finally {
      setLoading(false);
    }
  };

  const carregarCategorias = async () => {
    const { data } = await supabase
      .from('categorias')
      .select('*')
      .eq('tipo', 'receita')
      .order('nome');

    setCategorias(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const dados = {
        descricao: formData.descricao,
        valor: parseFloat(formData.valor),
        data_recebimento: formData.data_recebimento,
        categoria_id: formData.categoria_id || null,
        observacoes: formData.observacoes,
      };

      if (editingReceita) {
        const { error } = await supabase
          .from('receitas')
          .update(dados)
          .eq('id', editingReceita.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('receitas').insert([dados]);
        if (error) throw error;
      }

      setShowModal(false);
      resetForm();
      carregarReceitas();
    } catch (error) {
      console.error('Erro ao salvar receita:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta receita?')) return;

    try {
      const { error } = await supabase.from('receitas').delete().eq('id', id);
      if (error) throw error;
      carregarReceitas();
    } catch (error) {
      console.error('Erro ao deletar receita:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      descricao: '',
      valor: '',
      data_recebimento: format(new Date(), 'yyyy-MM-dd'),
      categoria_id: '',
      observacoes: '',
    });
    setEditingReceita(null);
  };

  const openEditModal = (receita: Receita) => {
    setEditingReceita(receita);
    setFormData({
      descricao: receita.descricao,
      valor: receita.valor.toString(),
      data_recebimento: receita.data_recebimento,
      categoria_id: receita.categoria_id || '',
      observacoes: receita.observacoes || '',
    });
    setShowModal(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const totalReceitas = receitas.reduce((sum, receita) => sum + Number(receita.valor), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Receitas
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Total: {formatCurrency(totalReceitas)}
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
          Nova Receita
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

      {/* Lista de receitas */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : receitas.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Nenhuma receita cadastrada neste mês
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Descrição
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Categoria
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Data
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
                {receitas.map((receita) => (
                  <tr key={receita.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {receita.descricao}
                      </div>
                      {receita.observacoes && (
                        <div className="text-xs text-gray-500">
                          {receita.observacoes}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {receita.categorias && (
                        <span
                          className="px-2 py-1 text-xs rounded-full text-white"
                          style={{ backgroundColor: receita.categorias.cor }}
                        >
                          {receita.categorias.nome}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(new Date(receita.data_recebimento), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      {formatCurrency(receita.valor)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openEditModal(receita)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(receita.id)}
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
                {editingReceita ? 'Editar Receita' : 'Nova Receita'}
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
                    Data de Recebimento
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.data_recebimento}
                    onChange={(e) =>
                      setFormData({ ...formData, data_recebimento: e.target.value })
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

