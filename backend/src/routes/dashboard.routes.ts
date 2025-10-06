import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { supabase } from '../lib/supabase.js';

const router = Router();

// Obter resumo financeiro do mês
router.get('/resumo', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { mes, ano } = req.query;
    const mesAtual = mes ? Number(mes) : new Date().getMonth() + 1;
    const anoAtual = ano ? Number(ano) : new Date().getFullYear();
    
    const startDate = `${anoAtual}-${String(mesAtual).padStart(2, '0')}-01`;
    const endDate = `${anoAtual}-${String(mesAtual).padStart(2, '0')}-31`;

    // Buscar contas a pagar do mês
    const { data: contas, error: contasError } = await supabase
      .from('contas_pagar')
      .select('valor, situacao')
      .eq('user_id', req.user!.id)
      .gte('data_vencimento', startDate)
      .lte('data_vencimento', endDate);

    if (contasError) throw contasError;

    // Buscar receitas do mês
    const { data: receitas, error: receitasError } = await supabase
      .from('receitas')
      .select('valor')
      .eq('user_id', req.user!.id)
      .gte('data_recebimento', startDate)
      .lte('data_recebimento', endDate);

    if (receitasError) throw receitasError;

    // Calcular totais
    const totalReceitas = receitas?.reduce((sum, r) => sum + Number(r.valor), 0) || 0;
    const totalDespesas = contas?.reduce((sum, c) => sum + Number(c.valor), 0) || 0;
    const totalPago = contas?.filter(c => c.situacao === 'PAGO')
      .reduce((sum, c) => sum + Number(c.valor), 0) || 0;
    const totalPendente = contas?.filter(c => c.situacao === 'PENDENTE' || c.situacao === 'ATRASADO')
      .reduce((sum, c) => sum + Number(c.valor), 0) || 0;

    const saldo = totalReceitas - totalDespesas;
    const saldoDisponivel = totalReceitas - totalPago;

    res.json({
      totalReceitas,
      totalDespesas,
      totalPago,
      totalPendente,
      saldo,
      saldoDisponivel,
      mes: mesAtual,
      ano: anoAtual,
    });
  } catch (error: any) {
    console.error('Erro ao buscar resumo:', error);
    res.status(500).json({ error: 'Erro ao buscar resumo financeiro' });
  }
});

// Obter despesas por categoria
router.get('/despesas-por-categoria', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { mes, ano } = req.query;
    const mesAtual = mes ? Number(mes) : new Date().getMonth() + 1;
    const anoAtual = ano ? Number(ano) : new Date().getFullYear();
    
    const startDate = `${anoAtual}-${String(mesAtual).padStart(2, '0')}-01`;
    const endDate = `${anoAtual}-${String(mesAtual).padStart(2, '0')}-31`;

    const { data, error } = await supabase
      .from('contas_pagar')
      .select('valor, categoria_id, categorias(nome, cor)')
      .eq('user_id', req.user!.id)
      .gte('data_vencimento', startDate)
      .lte('data_vencimento', endDate);

    if (error) throw error;

    // Agrupar por categoria
    const grouped = data?.reduce((acc: any, item: any) => {
      const categoria = item.categorias?.nome || 'Sem categoria';
      const cor = item.categorias?.cor || '#94a3b8';
      
      if (!acc[categoria]) {
        acc[categoria] = { nome: categoria, total: 0, cor };
      }
      acc[categoria].total += Number(item.valor);
      return acc;
    }, {});

    const resultado = Object.values(grouped || {});

    res.json(resultado);
  } catch (error: any) {
    console.error('Erro ao buscar despesas por categoria:', error);
    res.status(500).json({ error: 'Erro ao buscar despesas por categoria' });
  }
});

// Obter evolução mensal (últimos 6 meses)
router.get('/evolucao-mensal', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const meses = [];
    const hoje = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const mes = data.getMonth() + 1;
      const ano = data.getFullYear();
      
      const startDate = `${ano}-${String(mes).padStart(2, '0')}-01`;
      const endDate = `${ano}-${String(mes).padStart(2, '0')}-31`;

      // Receitas do mês
      const { data: receitas } = await supabase
        .from('receitas')
        .select('valor')
        .eq('user_id', req.user!.id)
        .gte('data_recebimento', startDate)
        .lte('data_recebimento', endDate);

      // Despesas do mês
      const { data: despesas } = await supabase
        .from('contas_pagar')
        .select('valor')
        .eq('user_id', req.user!.id)
        .gte('data_vencimento', startDate)
        .lte('data_vencimento', endDate);

      const totalReceitas = receitas?.reduce((sum, r) => sum + Number(r.valor), 0) || 0;
      const totalDespesas = despesas?.reduce((sum, d) => sum + Number(d.valor), 0) || 0;

      meses.push({
        mes: `${String(mes).padStart(2, '0')}/${ano}`,
        receitas: totalReceitas,
        despesas: totalDespesas,
        saldo: totalReceitas - totalDespesas,
      });
    }

    res.json(meses);
  } catch (error: any) {
    console.error('Erro ao buscar evolução mensal:', error);
    res.status(500).json({ error: 'Erro ao buscar evolução mensal' });
  }
});

export default router;

