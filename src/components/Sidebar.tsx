import React from 'react';
import { LayoutDashboard, Store, Receipt, TrendingUp, Package, LogOut } from 'lucide-react';
import { cn } from '../utils';
import type { View } from '../types';
import { supabase } from '../lib/supabase';

interface SidebarProps {
    currentView: View;
    setCurrentView: (view: View) => void;
}

export function Sidebar({ currentView, setCurrentView }: SidebarProps) {
    return (
        <aside className="w-72 bg-white border-r border-slate-200 p-6 flex flex-col gap-8 sticky top-0 h-screen">
            <div className="flex items-center gap-3 px-2">
                <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
                    <TrendingUp className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold tracking-tight">BrownieManager</span>
            </div>

            <nav className="flex-1 space-y-2">
                <button
                    onClick={() => setCurrentView('dashboard')}
                    className={cn("sidebar-item w-full", currentView === 'dashboard' && "sidebar-item-active")}
                >
                    <LayoutDashboard className="w-5 h-5" />
                    Dashboard
                </button>
                <button
                    onClick={() => setCurrentView('sales-points')}
                    className={cn("sidebar-item w-full", (currentView === 'sales-points' || currentView === 'point-detail') && "sidebar-item-active")}
                >
                    <Store className="w-5 h-5" />
                    Pontos de Venda
                </button>
                <button
                    onClick={() => setCurrentView('products')}
                    className={cn("sidebar-item w-full", currentView === 'products' && "sidebar-item-active")}
                >
                    <Package className="w-5 h-5" />
                    Produtos
                </button>
                <button
                    onClick={() => setCurrentView('expenses')}
                    className={cn("sidebar-item w-full", currentView === 'expenses' && "sidebar-item-active")}
                >
                    <Receipt className="w-5 h-5" />
                    Despesas
                </button>
            </nav>

            <div className="mt-auto glass-card p-4 bg-slate-900 text-white border-none">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-slate-700" />
                    <div>
                        <p className="text-xs font-bold">Usuário</p>
                        <p className="text-[10px] text-slate-400">BrownieManager</p>
                    </div>
                </div>
                <button
                    onClick={() => supabase.auth.signOut()}
                    className="w-full py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    <LogOut className="w-3 h-3" />
                    Sair do Sistema
                </button>
            </div>
        </aside>
    );
}
