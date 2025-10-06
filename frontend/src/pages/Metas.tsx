import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2, Target, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

interface Meta {
  id: string;
  nome: string;
  valor_alvo: number;
  valor_atual: number;
  data_limite?: string;
  atingida: boolean;
}

export default function Metas() {
  const [metas, setMetas] = useState<Meta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMeta, setEditingMeta] = useState<Meta | null>(null);

  const [formData, setFormData] = useState({
    nome: '',
    valor_alvo: '',
    valor_atual: '0',
    data_limite: '',
  });

  useEffect(() => {
    carregarMetas();
  }, []);

  const carregarMetas = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('metas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMetas(data || []);
    } catch (error) {
      console.error('Erro ao carregar metas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const dados = {
        nome: formData.nome,
        valor_alvo: parseFloat(formData.valor_alvo),
        valor_atual: parseFloat(formData.valor_atual),
        data_limite: formData.data_limite || null,
        atingida: parseFloat(formData.valor_atual) >= parseFloat(formData.valor_alvo),
      };

      if (editingMeta) {
        const { error } = await supabase
          .from('metas')
          .update(dados)
          .eq('id', editingMeta.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('metas').insert([dados]);
        if (error) throw error;
      }

      setShowModal(false);
      resetForm();
      carregarMetas();
    } catch (error) {
      console.error('Erro ao salvar meta:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta meta?')) return;

    try {
      const { error } = await supabase.from('metas').delete().eq('id', id);
      if (error) throw error;
      carregarMetas();
    } catch (error) {
      console.error('Erro ao deletar meta:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      valor_alvo: '',
      valor_atual: '0',
      data_limite: '',
    });
    setEditingMeta(null);
  };

  const openEditModal = (meta: Meta) => {
    setEditingMeta(meta);
    setFormData({
      nome: meta.nome,
      valor_alvo: meta.valor_alvo.toString(),
      valor_atual: meta.valor_atual.toString(),
      data_limite: meta.data_limite || '',
    });
    setShowModal(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const calcularProgresso = (meta: Meta) => {
    return Math.min((meta.valor_atual / meta.valor_alvo) * 100, 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Metas Financeiras
        </h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="btn btn-primary mt-4 sm:mt-0"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nova Meta
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : metas.length === 0 ? (
        <div className="card text-center py-12">
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Nenhuma meta cadastrada</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {metas.map((meta) => {
            const progresso = calcularProgresso(meta);
            return (
              <div key={meta.id} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        meta.atingida
                          ? 'bg-green-100 text-green-600'
                          : 'bg-primary-100 text-primary-600'
                      }`}
                    >
                      {meta.atingida ? (
                        <TrendingUp className="w-6 h-6" />
                      ) : (
                        <Target className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {meta.nome}
                      </h3>
                      {meta.data_limite && (
                        <p className="text-sm text-gray-500">
                          Até {format(new Date(meta.data_limite), 'dd/MM/yyyy')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => openEditModal(meta)}
                      className="text-primary-600 hover:text-primary-900"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(meta.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Progresso</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {progresso.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all ${
                        meta.atingida
                          ? 'bg-green-500'
                          : progresso > 75
                          ? 'bg-primary-500'
                          : progresso > 50
                          ? 'bg-yellow-500'
                          : 'bg-orange-500'
                      }`}
                      style={{ width: `${progresso}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Atual</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(meta.valor_atual)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Meta</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(meta.valor_alvo)}
                      </p>
                    </div>
                  </div>
                  {meta.atingida && (
                    <div className="mt-3 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-sm text-green-600 dark:text-green-400 text-center font-medium">
                        🎉 Meta atingida!
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
                {editingMeta ? 'Editar Meta' : 'Nova Meta'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nome da Meta
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) =>
                      setFormData({ ...formData, nome: e.target.value })
                    }
                    className="input"
                    placeholder="Ex: Reserva de emergência"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Valor Alvo
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.valor_alvo}
                    onChange={(e) =>
                      setFormData({ ...formData, valor_alvo: e.target.value })
                    }
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Valor Atual
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.valor_atual}
                    onChange={(e) =>
                      setFormData({ ...formData, valor_atual: e.target.value })
                    }
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Data Limite (opcional)
                  </label>
                  <input
                    type="date"
                    value={formData.data_limite}
                    onChange={(e) =>
                      setFormData({ ...formData, data_limite: e.target.value })
                    }
                    className="input"
                  />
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

