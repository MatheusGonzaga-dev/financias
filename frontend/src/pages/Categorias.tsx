import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2, Tag } from 'lucide-react';

interface Categoria {
  id: string;
  nome: string;
  cor: string;
  tipo: 'despesa' | 'receita';
}

const CORES_DISPONIVEIS = [
  '#ef4444', '#f59e0b', '#10b981', '#3b82f6',
  '#6366f1', '#8b5cf6', '#ec4899', '#14b8a6',
  '#f97316', '#84cc16', '#06b6d4', '#a855f7',
];

export default function Categorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState<Categoria | null>(null);
  const [tipoFiltro, setTipoFiltro] = useState<'todas' | 'despesa' | 'receita'>('todas');

  const [formData, setFormData] = useState({
    nome: '',
    cor: CORES_DISPONIVEIS[0],
    tipo: 'despesa' as 'despesa' | 'receita',
  });

  useEffect(() => {
    carregarCategorias();
  }, [tipoFiltro]);

  const carregarCategorias = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('categorias')
        .select('*')
        .order('tipo')
        .order('nome');

      if (tipoFiltro !== 'todas') {
        query = query.eq('tipo', tipoFiltro);
      }

      const { data, error } = await query;

      if (error) throw error;
      setCategorias(data || []);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingCategoria) {
        const { error } = await supabase
          .from('categorias')
          .update(formData)
          .eq('id', editingCategoria.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('categorias').insert([formData]);
        if (error) throw error;
      }

      setShowModal(false);
      resetForm();
      carregarCategorias();
    } catch (error) {
      console.error('Erro ao salvar categoria:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta categoria?')) return;

    try {
      const { error } = await supabase.from('categorias').delete().eq('id', id);
      if (error) throw error;
      carregarCategorias();
    } catch (error) {
      console.error('Erro ao deletar categoria:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      cor: CORES_DISPONIVEIS[0],
      tipo: 'despesa',
    });
    setEditingCategoria(null);
  };

  const openEditModal = (categoria: Categoria) => {
    setEditingCategoria(categoria);
    setFormData({
      nome: categoria.nome,
      cor: categoria.cor,
      tipo: categoria.tipo,
    });
    setShowModal(true);
  };

  const categoriasDespesa = categorias.filter((c) => c.tipo === 'despesa');
  const categoriasReceita = categorias.filter((c) => c.tipo === 'receita');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Categorias
        </h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="btn btn-primary mt-4 sm:mt-0"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nova Categoria
        </button>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="flex space-x-2">
          <button
            onClick={() => setTipoFiltro('todas')}
            className={`px-4 py-2 rounded-lg font-medium ${
              tipoFiltro === 'todas'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            Todas
          </button>
          <button
            onClick={() => setTipoFiltro('despesa')}
            className={`px-4 py-2 rounded-lg font-medium ${
              tipoFiltro === 'despesa'
                ? 'bg-red-600 text-white'
                : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            Despesas
          </button>
          <button
            onClick={() => setTipoFiltro('receita')}
            className={`px-4 py-2 rounded-lg font-medium ${
              tipoFiltro === 'receita'
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            Receitas
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Categorias de Despesa */}
          {(tipoFiltro === 'todas' || tipoFiltro === 'despesa') && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Despesas ({categoriasDespesa.length})
              </h2>
              <div className="space-y-2">
                {categoriasDespesa.map((categoria) => (
                  <div
                    key={categoria.id}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: categoria.cor }}
                      >
                        <Tag className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {categoria.nome}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openEditModal(categoria)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(categoria.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {categoriasDespesa.length === 0 && (
                  <p className="text-center text-gray-500 py-4">
                    Nenhuma categoria de despesa
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Categorias de Receita */}
          {(tipoFiltro === 'todas' || tipoFiltro === 'receita') && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Receitas ({categoriasReceita.length})
              </h2>
              <div className="space-y-2">
                {categoriasReceita.map((categoria) => (
                  <div
                    key={categoria.id}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: categoria.cor }}
                      >
                        <Tag className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {categoria.nome}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openEditModal(categoria)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(categoria.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {categoriasReceita.length === 0 && (
                  <p className="text-center text-gray-500 py-4">
                    Nenhuma categoria de receita
                  </p>
                )}
              </div>
            </div>
          )}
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
                {editingCategoria ? 'Editar Categoria' : 'Nova Categoria'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nome
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) =>
                      setFormData({ ...formData, nome: e.target.value })
                    }
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tipo
                  </label>
                  <select
                    value={formData.tipo}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        tipo: e.target.value as 'despesa' | 'receita',
                      })
                    }
                    className="input"
                  >
                    <option value="despesa">Despesa</option>
                    <option value="receita">Receita</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cor
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {CORES_DISPONIVEIS.map((cor) => (
                      <button
                        key={cor}
                        type="button"
                        onClick={() => setFormData({ ...formData, cor })}
                        className={`w-10 h-10 rounded-lg ${
                          formData.cor === cor ? 'ring-2 ring-offset-2 ring-primary-500' : ''
                        }`}
                        style={{ backgroundColor: cor }}
                      />
                    ))}
                  </div>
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

