import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { supabase } from '../lib/supabase.js';
import { z } from 'zod';

const router = Router();

// Schema de validação
const contaPagarSchema = z.object({
  descricao: z.string().min(1, 'Descrição é obrigatória'),
  valor: z.number().positive('Valor deve ser positivo'),
  data_vencimento: z.string(),
  situacao: z.enum(['PAGO', 'PENDENTE', 'ATRASADO']).default('PENDENTE'),
  categoria_id: z.string().uuid().optional().nullable(),
  data_pagamento: z.string().optional().nullable(),
  observacoes: z.string().optional(),
  recorrente: z.boolean().default(false),
  frequencia: z.enum(['mensal', 'anual', 'semanal', 'unico']).default('unico'),
});

// Listar todas as contas a pagar do usuário
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { mes, ano } = req.query;
    
    let query = supabase
      .from('contas_pagar')
      .select('*, categorias(nome, cor, icone)')
      .eq('user_id', req.user!.id)
      .order('data_vencimento', { ascending: true });

    if (mes && ano) {
      const startDate = `${ano}-${String(mes).padStart(2, '0')}-01`;
      const endDate = `${ano}-${String(mes).padStart(2, '0')}-31`;
      query = query.gte('data_vencimento', startDate).lte('data_vencimento', endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao buscar contas:', error);
    res.status(500).json({ error: 'Erro ao buscar contas a pagar' });
  }
});

// Buscar uma conta específica
router.get('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('contas_pagar')
      .select('*, categorias(nome, cor, icone)')
      .eq('id', id)
      .eq('user_id', req.user!.id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Conta não encontrada' });
    }

    res.json(data);
  } catch (error: any) {
    console.error('Erro ao buscar conta:', error);
    res.status(500).json({ error: 'Erro ao buscar conta' });
  }
});

// Criar nova conta a pagar
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const validatedData = contaPagarSchema.parse(req.body);

    const { data, error } = await supabase
      .from('contas_pagar')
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
    console.error('Erro ao criar conta:', error);
    res.status(500).json({ error: 'Erro ao criar conta a pagar' });
  }
});

// Atualizar conta a pagar
router.put('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const validatedData = contaPagarSchema.partial().parse(req.body);

    const { data, error } = await supabase
      .from('contas_pagar')
      .update(validatedData)
      .eq('id', id)
      .eq('user_id', req.user!.id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Conta não encontrada' });
    }

    res.json(data);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Dados inválidos', details: error.errors });
    }
    console.error('Erro ao atualizar conta:', error);
    res.status(500).json({ error: 'Erro ao atualizar conta' });
  }
});

// Deletar conta a pagar
router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('contas_pagar')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user!.id);

    if (error) throw error;

    res.status(204).send();
  } catch (error: any) {
    console.error('Erro ao deletar conta:', error);
    res.status(500).json({ error: 'Erro ao deletar conta' });
  }
});

export default router;

