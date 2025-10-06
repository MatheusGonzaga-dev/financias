import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { supabase } from '../lib/supabase.js';
import { z } from 'zod';

const router = Router();

const categoriaSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório'),
  cor: z.string().default('#6366f1'),
  icone: z.string().default('tag'),
  tipo: z.enum(['despesa', 'receita']),
});

// Listar todas as categorias do usuário
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { tipo } = req.query;
    
    let query = supabase
      .from('categorias')
      .select('*')
      .eq('user_id', req.user!.id)
      .order('nome', { ascending: true });

    if (tipo) {
      query = query.eq('tipo', tipo);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao buscar categorias:', error);
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
});

// Criar nova categoria
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const validatedData = categoriaSchema.parse(req.body);

    const { data, error } = await supabase
      .from('categorias')
      .insert([{
        ...validatedData,
        user_id: req.user!.id,
      }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ error: 'Categoria já existe' });
      }
      throw error;
    }

    res.status(201).json(data);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    }
    console.error('Erro ao criar categoria:', error);
    res.status(500).json({ error: 'Erro ao criar categoria' });
  }
});

// Atualizar categoria
router.put('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const validatedData = categoriaSchema.partial().parse(req.body);

    const { data, error } = await supabase
      .from('categorias')
      .update(validatedData)
      .eq('id', id)
      .eq('user_id', req.user!.id)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    }
    console.error('Erro ao atualizar categoria:', error);
    res.status(500).json({ error: 'Erro ao atualizar categoria' });
  }
});

// Deletar categoria
router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('categorias')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user!.id);

    if (error) throw error;

    res.status(204).send();
  } catch (error: any) {
    console.error('Erro ao deletar categoria:', error);
    res.status(500).json({ error: 'Erro ao deletar categoria' });
  }
});

export default router;

