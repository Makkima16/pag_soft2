'use client';

import { useState, Fragment } from 'react';
import Link from 'next/link';
import { Toaster } from "react-hot-toast"; // <-- 1. IMPORTACIÓN AÑADIDA
import ThemeToggle from '@/components/ui/ThemeHomeToggle';
import { Menu, X } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/SideBar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen w-full bg-white dark:bg-gray-950">
            
            {/* --- Sidebar para Escritorio (Desktop) --- */}
            <aside className="hidden w-64 flex-col border-r bg-gray-50 dark:bg-gray-900/50 md:flex">
                <DashboardSidebar />
            </aside>

            {/* --- Contenedor para la vista principal --- */}
            <div className="flex flex-1 flex-col">
                {/* --- Header para Móvil --- */}
                <header className="flex h-16 items-center justify-between border-b bg-gray-50 dark:bg-gray-900/50 px-4 md:hidden">
                    <button onClick={() => setSidebarOpen(true)} className="p-2">
                        <Menu className="h-6 w-6 text-gray-800 dark:text-white" />
                    </button>
                    <Link href="/" className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                         <svg className="h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5-10-5-10 5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                    </Link>
                    <div className="w-8"></div>
                </header>

                {/* --- Contenido Principal de la página --- */}
                <main className="flex-1 p-6 md:p-10">
                    {children}
                </main>
            </div>

            {/* --- Menú Deslizable para Móvil (Overlay) --- */}
            {isSidebarOpen && (
                <Fragment>
                    <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-20 bg-black/50 md:hidden" />
                    <div className="fixed top-0 left-0 z-30 h-full w-64 bg-gray-50 dark:bg-gray-900 shadow-xl"
                        style={{ transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)' }}>
                        <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-2">
                            <X className="h-6 w-6 text-gray-800 dark:text-white" />
                        </button>
                        <DashboardSidebar onLinkClick={() => setSidebarOpen(false)} />
                    </div>
                </Fragment>
            )}

            {/* --- Componentes Globales (Toaster y ThemeToggle) --- */}
            <div className="fixed bottom-4 right-4 z-50">
                <ThemeToggle />
            </div>

            {/* 2. COMPONENTE TOASTER AÑADIDO */}
            <Toaster
                position="top-right"
                toastOptions={{
                    success: {
                        style: {
                            background: '#4BB543',
                            color: 'white',
                        },
                    },
                    error: {
                        style: {
                            background: '#EF4444',
                            color: 'white',
                        },
                    },
                }}
            />
        </div>
    );
}