import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { supabase } from '../lib/supabase.js';
import { z } from 'zod';

const router = Router();

const receitaSchema = z.object({
  descricao: z.string().min(1, 'Descrição é obrigatória'),
  valor: z.number().positive('Valor deve ser positivo'),
  data_recebimento: z.string(),
  categoria_id: z.string().uuid().optional().nullable(),
  observacoes: z.string().optional(),
  recorrente: z.boolean().default(false),
  frequencia: z.enum(['mensal', 'anual', 'semanal', 'unico']).default('unico'),
});

// Listar todas as receitas do usuário
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { mes, ano } = req.query;
    
    let query = supabase
      .from('receitas')
      .select('*, categorias(nome, cor, icone)')
      .eq('user_id', req.user!.id)
      .order('data_recebimento', { ascending: true });

    if (mes && ano) {
      const startDate = `${ano}-${String(mes).padStart(2, '0')}-01`;
      const endDate = `${ano}-${String(mes).padStart(2, '0')}-31`;
      query = query.gte('data_recebimento', startDate).lte('data_recebimento', endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao buscar receitas:', error);
    res.status(500).json({ error: 'Erro ao buscar receitas' });
  }
});

// Criar nova receita
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const validatedData = receitaSchema.parse(req.body);

    const { data, error } = await supabase
      .from('receitas')
      .insert([{
        ...validatedData,
        user_id: req.user!.id,
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    }
    console.error('Erro ao criar receita:', error);
    res.status(500).json({ error: 'Erro ao criar receita' });
  }
});

// Atualizar receita
router.put('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const validatedData = receitaSchema.partial().parse(req.body);

    const { data, error } = await supabase
      .from('receitas')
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
    console.error('Erro ao atualizar receita:', error);
    res.status(500).json({ error: 'Erro ao atualizar receita' });
  }
});

// Deletar receita
router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('receitas')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user!.id);

    if (error) throw error;

    res.status(204).send();
  } catch (error: any) {
    console.error('Erro ao deletar receita:', error);
    res.status(500).json({ error: 'Erro ao deletar receita' });
  }
});

export default router;

