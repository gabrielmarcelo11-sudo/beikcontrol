import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Store,
  Receipt,
  TrendingUp,
  Plus,
  Search,
  ChevronRight,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  MoreVertical,
  ArrowLeft,
  Trash2,
  Bell,
  MessageCircle,
  Edit2,
  Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { cn, formatCurrency, formatDate } from './utils';
import type { SalesPoint, SaleEntry, Expense, Stats, View, Product } from './types';
import { Sidebar } from './components/Sidebar';
import { Auth } from './components/Auth';
import { supabase } from './lib/supabase';
import type { User } from '@supabase/supabase-js';

type ModalType = 'none' | 'new-point' | 'edit-point' | 'new-product' | 'edit-product' | 'new-sale' | 'new-expense' | 'expiring-alerts';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [selectedPoint, setSelectedPoint] = useState<SalesPoint | null>(null);
  const [pointToEdit, setPointToEdit] = useState<SalesPoint | null>(null);
  const [salesPoints, setSalesPoints] = useState<SalesPoint[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [pointSales, setPointSales] = useState<SaleEntry[]>([]);
  const [expiringSales, setExpiringSales] = useState<SaleEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [session, setSession] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session?.user ?? null);
      if (session) fetchInitialData();
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session?.user ?? null);
      if (session) fetchInitialData();
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [pointsRes, statsRes, expensesRes, expiringRes, productsRes] = await Promise.all([
        fetch('/api/sales-points'),
        fetch('/api/stats'),
        fetch('/api/expenses'),
        fetch('/api/expiring-sales'),
        fetch('/api/products')
      ]);

      const points = await pointsRes.json();
      const statsData = await statsRes.json();
      const expensesData = await expensesRes.json();
      const expiringData = await expiringRes.json();
      const productsData = await productsRes.json();

      setSalesPoints(points);
      setProducts(productsData);
      setStats(statsData);
      setExpenses(expensesData);
      setExpiringSales(expiringData);

      // Show alert if there are expiring sales and we are on dashboard
      if (expiringData.length > 0 && currentView === 'dashboard') {
        setActiveModal('expiring-alerts');
      }
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPointSales = async (pointId: number) => {
    try {
      const res = await fetch(`/api/sales/${pointId}`);
      const data = await res.json();
      setPointSales(data);
    } catch (error) {
      console.error("Failed to fetch point sales", error);
    }
  };

  const handlePointClick = (point: SalesPoint) => {
    setSelectedPoint(point);
    fetchPointSales(point.id);
    setCurrentView('point-detail');
    setSearchTerm('');
  };

  const handleAddPoint = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;

    try {
      const res = await fetch('/api/sales-points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone })
      });
      if (res.ok) {
        setActiveModal('none');
        fetchInitialData();
      }
    } catch (error) {
      console.error("Failed to add point", error);
    }
  };

  const handleEditPoint = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pointToEdit) return;
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;

    try {
      const res = await fetch(`/api/sales-points/${pointToEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone })
      });
      if (res.ok) {
        setActiveModal('none');
        setPointToEdit(null);
        fetchInitialData();
      }
    } catch (error) {
      console.error("Failed to edit point", error);
    }
  };

  const handleAddProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const default_price = Number(formData.get('default_price'));

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, default_price })
      });
      if (res.ok) {
        setActiveModal('none');
        fetchInitialData();
      }
    } catch (error) {
      console.error("Failed to add product", error);
    }
  };

  const handleEditProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!productToEdit) return;
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const default_price = Number(formData.get('default_price'));

    try {
      const res = await fetch(`/api/products/${productToEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, default_price })
      });
      if (res.ok) {
        setActiveModal('none');
        setProductToEdit(null);
        fetchInitialData();
      }
    } catch (error) {
      console.error("Failed to edit product", error);
    }
  };

  const handleAddSale = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedPoint) return;

    const formData = new FormData(e.currentTarget);
    const quantity = Number(formData.get('quantity'));
    const unit_value = Number(formData.get('unit_value'));
    const product_id = formData.get('product_id') ? Number(formData.get('product_id')) : undefined;

    const data = {
      sales_point_id: selectedPoint.id,
      product_id,
      quantity,
      unit_value,
      total_value: quantity * unit_value,
      manufacturing_date: formData.get('manufacturing_date'),
      delivery_date: formData.get('delivery_date'),
      due_date: formData.get('due_date'),
      payment_status: 'ABERTO'
    };

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        setActiveModal('none');
        fetchPointSales(selectedPoint.id);
        fetchInitialData();
      }
    } catch (error) {
      console.error("Failed to add sale", error);
    }
  };

  const handleAddExpense = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const data = {
      product: formData.get('product'),
      value: Number(formData.get('value')),
      date: formData.get('date'),
      category: formData.get('category')
    };

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        setActiveModal('none');
        fetchInitialData();
      }
    } catch (error) {
      console.error("Failed to add expense", error);
    }
  };

  const updatePaymentStatus = async (saleId: number, status: 'PAGO' | 'ABERTO') => {
    try {
      await fetch(`/api/sales/${saleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payment_status: status })
      });
      if (selectedPoint) fetchPointSales(selectedPoint.id);
      fetchInitialData();
    } catch (error) {
      console.error("Failed to update status", error);
    }
  };

  const updateReturnedQuantity = async (saleId: number, quantity: number) => {
    try {
      await fetch(`/api/sales/${saleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returned_quantity: quantity })
      });
      if (selectedPoint) fetchPointSales(selectedPoint.id);
      fetchInitialData();
    } catch (error) {
      console.error("Failed to update returned quantity", error);
    }
  };

  const deleteExpense = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta despesa?')) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      if (res.ok) fetchInitialData();
    } catch (error) {
      console.error("Failed to delete expense", error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteSale = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta entrega?')) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/sales/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (selectedPoint) fetchPointSales(selectedPoint.id);
        fetchInitialData();
      }
    } catch (error) {
      console.error("Failed to delete sale", error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteSalesPoint = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!confirm('Tem certeza que deseja excluir este ponto de venda? Todas as vendas vinculadas também serão excluídas.')) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/sales-points/${id}`, { method: 'DELETE' });
      if (res.ok) fetchInitialData();
    } catch (error) {
      console.error("Failed to delete sales point", error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteProduct = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) fetchInitialData();
    } catch (error) {
      console.error("Failed to delete product", error);
    } finally {
      setIsLoading(false);
    }
  };

  const sendRestockMessage = (sale: SaleEntry) => {
    const productInfo = sale.product_name ? ` de ${sale.product_name}` : '';
    const message = `Olá, tudo bem? Notei que os brownies${productInfo} entregues em ${formatDate(sale.delivery_date)} estão próximos do vencimento (${formatDate(sale.due_date)}). Gostaria de agendar um reabastecimento para garantir produtos sempre fresquinhos?`;
    const encodedMessage = encodeURIComponent(message);
    const phone = sale.point_phone?.replace(/\D/g, '');

    if (phone) {
      window.open(`https://wa.me/55${phone}?text=${encodedMessage}`, '_blank');
    } else {
      alert('Telefone não cadastrado para este ponto de venda.');
    }
  };
  const renderDashboard = () => {
    if (!stats) return null;

    const chartData = [
      { name: 'Vendas', value: stats.totalSales, color: '#0ea5e9' },
      { name: 'Recebido', value: stats.totalReceived, color: '#10b981' },
      { name: 'Pendente', value: stats.totalPending, color: '#f59e0b' },
      { name: 'Despesas', value: stats.totalExpenses, color: '#ef4444' },
    ];

    return (
      <div className="space-y-8">
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-slate-500 mt-1">Visão geral do seu negócio de brownies.</p>
          </div>
          <div className="flex gap-3">
            {expiringSales.length > 0 && (
              <button
                onClick={() => setActiveModal('expiring-alerts')}
                className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl text-sm font-medium text-amber-700 hover:bg-amber-100 transition-colors relative"
              >
                <Bell className="w-4 h-4" />
                Alertas ({expiringSales.length})
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
              </button>
            )}
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
              <Calendar className="w-4 h-4" />
              Este Mês
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total de Vendas', value: stats.totalSales, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Total Recebido', value: stats.totalReceived, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'À Receber', value: stats.totalPending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Saldo Líquido', value: stats.balance, icon: Receipt, color: 'text-slate-900', bg: 'bg-slate-100' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={cn("p-3 rounded-xl", stat.bg)}>
                  <stat.icon className={cn("w-6 h-6", stat.color)} />
                </div>
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3" />
                  12%
                </span>
              </div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-1">{formatCurrency(stat.value)}</h3>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <div className="lg:col-span-2 glass-card p-6">
            <h3 className="text-lg font-semibold mb-6">Desempenho Financeiro</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(value) => `R$${value}`} />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [formatCurrency(value), 'Valor']}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Expenses */}
          <div className="glass-card p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Últimas Compras</h3>
              <button onClick={() => setCurrentView('expenses')} className="text-sm text-brand-600 font-medium hover:underline">Ver todas</button>
            </div>
            <div className="space-y-4 flex-1">
              {expenses.slice(0, 5).map((expense, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                      <Receipt className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{expense.product}</p>
                      <p className="text-xs text-slate-500">{formatDate(expense.date)}</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-red-600">-{formatCurrency(expense.value)}</p>
                </div>
              ))}
              {expenses.length === 0 && (
                <p className="text-center text-slate-400 py-8 italic">Nenhuma despesa registrada.</p>
              )}
            </div>
          </div>
        </div>

        {/* Expiring Alerts Section */}
        {expiringSales.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 border-l-4 border-l-amber-500 bg-amber-50/30"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                  <Bell className="w-6 h-6 animate-bounce" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Alertas de Vencimento</h3>
                  <p className="text-sm text-slate-500">Produtos que vencem nos próximos 3 dias.</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">
                {expiringSales.length} {expiringSales.length === 1 ? 'alerta' : 'alertas'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {expiringSales.map((sale) => (
                <div key={sale.id} className="bg-white p-4 rounded-2xl border border-amber-100 shadow-sm hover:shadow-md transition-all group">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-slate-900">{sale.point_name}</h4>
                      <p className="text-xs font-medium text-slate-500">{sale.product_name || 'Brownie Tradicional'}</p>
                    </div>
                    <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                      {formatDate(sale.due_date)}
                    </span>
                  </div>
                  <div className="flex items-end justify-between mt-4">
                    <div className="text-xs text-slate-500">
                      <p>Qtd: <span className="font-bold text-slate-700">{sale.quantity} unid.</span></p>
                    </div>
                    <button
                      onClick={() => sendRestockMessage(sale)}
                      className="flex items-center gap-2 px-3 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all shadow-sm shadow-emerald-500/20 active:scale-95"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    );
  };

  const renderSalesPoints = () => {
    const filteredPoints = salesPoints.filter(p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="space-y-8">
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Pontos de Venda</h1>
            <p className="text-slate-500 mt-1">Gerencie seus parceiros e locais de distribuição.</p>
          </div>
          <button
            onClick={() => setActiveModal('new-point')}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-xl text-sm font-medium hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/20"
          >
            <Plus className="w-4 h-4" />
            Novo Ponto
          </button>
        </header>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar ponto de venda..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPoints.map((point, i) => (
            <motion.div
              key={point.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => handlePointClick(point)}
              className="glass-card p-6 cursor-pointer hover:shadow-md hover:border-brand-200 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                  <Store className="w-6 h-6" />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPointToEdit(point);
                      setActiveModal('edit-point');
                    }}
                    className="p-2 text-slate-300 hover:text-brand-500 transition-colors"
                    title="Editar ponto de venda"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => deleteSalesPoint(e, point.id)}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                    title="Excluir ponto de venda"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-brand-500 transition-colors" />
                </div>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{point.name}</h3>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Status</p>
                  <span className="text-xs font-medium text-emerald-600 flex items-center gap-1 mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Ativo
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Ações</p>
                  <p className="text-sm font-bold mt-1 text-brand-600">Ver Detalhes</p>
                </div>
              </div>
            </motion.div>
          ))}
          {filteredPoints.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400 italic">
              Nenhum ponto de venda encontrado.
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderPointDetail = () => {
    if (!selectedPoint) return null;

    const totalGeral = pointSales.reduce((acc, s) => acc + s.total_value, 0);
    const totalRecebido = pointSales.filter(s => s.payment_status === 'PAGO').reduce((acc, s) => acc + s.total_value, 0);
    const aReceber = totalGeral - totalRecebido;

    return (
      <div className="space-y-8">
        <header className="flex items-center gap-4">
          <button
            onClick={() => setCurrentView('sales-points')}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{selectedPoint.name}</h1>
            <p className="text-slate-500 mt-1">Histórico de entregas e pagamentos.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 border-l-4 border-l-blue-500">
            <p className="text-sm font-medium text-slate-500">Total Geral</p>
            <h3 className="text-2xl font-bold mt-1">{formatCurrency(totalGeral)}</h3>
          </div>
          <div className="glass-card p-6 border-l-4 border-l-emerald-500">
            <p className="text-sm font-medium text-slate-500">Total Recebido</p>
            <h3 className="text-2xl font-bold mt-1">{formatCurrency(totalRecebido)}</h3>
          </div>
          <div className="glass-card p-6 border-l-4 border-l-amber-500">
            <p className="text-sm font-medium text-slate-500">À Receber</p>
            <h3 className="text-2xl font-bold mt-1">{formatCurrency(aReceber)}</h3>
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="p-6 border-bottom border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-semibold">Entregas Realizadas</h3>
            <button
              onClick={() => setActiveModal('new-sale')}
              className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-xl text-sm font-medium hover:bg-brand-600 transition-all"
            >
              <Plus className="w-4 h-4" />
              Nova Entrega
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-y border-slate-100">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Produto</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Qtd</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Fabricação</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Entrega</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Vencimento</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Devolvidos</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Valor Unit.</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pointSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold">{sale.product_name || 'Produto Padrão'}</td>
                    <td className="px-6 py-4 text-sm font-medium">{sale.quantity}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatDate(sale.manufacturing_date)}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-semibold">{formatDate(sale.delivery_date)}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatDate(sale.due_date)}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      <input
                        type="number"
                        defaultValue={sale.returned_quantity || 0}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val !== sale.returned_quantity) {
                            updateReturnedQuantity(sale.id, val);
                          }
                        }}
                        className="w-16 px-2 py-1 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500/20 outline-none"
                      />
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatCurrency(sale.unit_value)}</td>
                    <td className="px-6 py-4 text-sm font-bold">{formatCurrency(sale.total_value)}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold",
                        sale.payment_status === 'PAGO'
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      )}>
                        {sale.payment_status === 'PAGO' ? 'Pago' : 'Em Aberto'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updatePaymentStatus(sale.id, sale.payment_status === 'PAGO' ? 'ABERTO' : 'PAGO');
                          }}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                            sale.payment_status === 'PAGO'
                              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              : "bg-brand-500 text-white hover:bg-brand-600 shadow-sm"
                          )}
                        >
                          {sale.payment_status === 'PAGO' ? 'Reabrir' : 'Marcar Pago'}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSale(sale.id);
                          }}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                          title="Excluir entrega"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pointSales.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-slate-400 italic">
                      Nenhuma entrega registrada para este ponto.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderExpenses = () => {
    const filteredExpenses = expenses.filter(e =>
      e.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="space-y-8">
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Controle de Compras</h1>
            <p className="text-slate-500 mt-1">Registre insumos, embalagens e outras despesas.</p>
          </div>
          <button
            onClick={() => setActiveModal('new-expense')}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
          >
            <Plus className="w-4 h-4" />
            Nova Despesa
          </button>
        </header>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar despesa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 glass-card overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-y border-slate-100">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Data</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Produto/Serviço</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Categoria</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Valor</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-600">{formatDate(expense.date)}</td>
                    <td className="px-6 py-4 text-sm font-semibold">{expense.product}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">
                        {expense.category || 'Insumos'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-red-600 text-right">{formatCurrency(expense.value)}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteExpense(expense.id);
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                        title="Excluir despesa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredExpenses.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                      Nenhuma despesa encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Resumo de Gastos</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Total Acumulado</span>
                  <span className="text-lg font-bold text-red-600">{formatCurrency(stats?.totalExpenses || 0)}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-red-500 h-full" style={{ width: '100%' }} />
                </div>
              </div>
            </div>

            <div className="glass-card p-6 bg-brand-500 text-white border-none">
              <h3 className="font-bold mb-2">Dica de Gestão</h3>
              <p className="text-sm text-brand-50 opacity-90 leading-relaxed">
                Mantenha suas notas fiscais organizadas para facilitar o fechamento do mês.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderProducts = () => {
    return (
      <div className="space-y-8">
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Produtos</h1>
            <p className="text-slate-500 mt-1">Gerencie os produtos para abastecimento.</p>
          </div>
          <button
            onClick={() => setActiveModal('new-product')}
            className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-xl text-sm font-medium hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/20"
          >
            <Plus className="w-4 h-4" />
            Novo Produto
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-6 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center text-brand-600 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                  <Package className="w-6 h-6" />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setProductToEdit(product);
                      setActiveModal('edit-product');
                    }}
                    className="p-2 text-slate-300 hover:text-brand-500 transition-colors"
                    title="Editar produto"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => deleteProduct(e, product.id)}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                    title="Excluir produto"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{product.name}</h3>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Valor Padrão</p>
                  <p className="text-sm font-bold mt-1 text-slate-900">{formatCurrency(product.default_price)}</p>
                </div>
              </div>
            </motion.div>
          ))}
          {products.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400 italic">
              Nenhum produto cadastrado.
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderModal = () => {
    if (activeModal === 'none') return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xl font-bold">
              {activeModal === 'new-point' && 'Novo Ponto de Venda'}
              {activeModal === 'edit-point' && 'Editar Ponto de Venda'}
              {activeModal === 'new-product' && 'Novo Produto'}
              {activeModal === 'edit-product' && 'Editar Produto'}
              {activeModal === 'new-sale' && 'Nova Entrega'}
              {activeModal === 'new-expense' && 'Nova Despesa'}
            </h3>
            <button onClick={() => { setActiveModal('none'); setPointToEdit(null); setProductToEdit(null); }} className="text-slate-400 hover:text-slate-600">
              <Plus className="w-6 h-6 rotate-45" />
            </button>
          </div>

          <form
            onSubmit={
              activeModal === 'new-point' ? handleAddPoint :
                activeModal === 'edit-point' ? handleEditPoint :
                  activeModal === 'new-product' ? handleAddProduct :
                    activeModal === 'edit-product' ? handleEditProduct :
                      activeModal === 'new-sale' ? handleAddSale :
                        handleAddExpense
            }
            className="p-6 space-y-4"
          >
            {activeModal === 'new-point' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Ponto</label>
                  <input name="name" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" placeholder="Ex: Padaria Almeida" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp (DDD + Número)</label>
                  <input name="phone" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" placeholder="Ex: 11999999999" />
                </div>
              </div>
            )}

            {activeModal === 'edit-point' && pointToEdit && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Ponto</label>
                  <input name="name" defaultValue={pointToEdit.name} required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">WhatsApp (DDD + Número)</label>
                  <input name="phone" defaultValue={pointToEdit.phone || ''} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
              </div>
            )}

            {activeModal === 'new-product' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Produto</label>
                  <input name="name" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" placeholder="Ex: Brownie Tradicional" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Valor Unitário Padrão</label>
                  <input name="default_price" type="number" step="0.01" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
              </div>
            )}

            {activeModal === 'edit-product' && productToEdit && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Produto</label>
                  <input name="name" defaultValue={productToEdit.name} required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Valor Unitário Padrão</label>
                  <input name="default_price" type="number" step="0.01" defaultValue={productToEdit.default_price} required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
              </div>
            )}

            {activeModal === 'new-sale' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Produto</label>
                  <select name="product_id" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" required>
                    <option value="">Selecione um produto</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Quantidade</label>
                    <input name="quantity" type="number" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Valor Unitário</label>
                    <input name="unit_value" type="number" step="0.01" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data de Fabricação</label>
                  <input name="manufacturing_date" type="date" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data de Entrega</label>
                  <input name="delivery_date" type="date" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data de Vencimento</label>
                  <input name="due_date" type="date" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
              </>
            )}

            {activeModal === 'new-expense' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Produto/Serviço</label>
                  <input name="product" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" placeholder="Ex: Chocolate 50%" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Valor</label>
                    <input name="value" type="number" step="0.01" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                    <select name="category" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none">
                      <option value="Insumos">Insumos</option>
                      <option value="Embalagens">Embalagens</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Outros">Outros</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                  <input name="date" type="date" required className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 outline-none" />
                </div>
              </>
            )}

            {activeModal === 'expiring-alerts' && (
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                <p className="text-sm text-slate-500 mb-4">Os seguintes pontos possuem produtos que vencem nos próximos 3 dias:</p>
                {expiringSales.map((sale) => (
                  <div key={sale.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-slate-900">{sale.point_name}</h4>
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-[10px] font-bold uppercase tracking-wider">Vencendo</span>
                      </div>
                      <p className="text-sm font-medium text-slate-700">{sale.product_name || 'Brownie Tradicional'}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Vencimento: <span className="font-semibold text-amber-600">{formatDate(sale.due_date)}</span>
                      </p>
                      <p className="text-xs text-slate-500">Qtd: {sale.quantity} unidades</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => sendRestockMessage(sale)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 text-white rounded-xl text-xs font-bold hover:bg-brand-600 transition-all shadow-md shadow-brand-500/20 active:scale-95 whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Pedir Reposição
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeModal !== 'expiring-alerts' && (
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModal('none')}
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-brand-500 text-white rounded-xl font-medium hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/20"
                >
                  Salvar
                </button>
              </div>
            )}
          </form>
        </motion.div>
      </div>
    );
  };

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {renderModal()}
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        {isLoading && (
          <div className="fixed top-4 right-4 z-50">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-500"></div>
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {currentView === 'dashboard' && renderDashboard()}
            {currentView === 'sales-points' && renderSalesPoints()}
            {currentView === 'point-detail' && renderPointDetail()}
            {currentView === 'expenses' && renderExpenses()}
            {currentView === 'products' && renderProducts()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
