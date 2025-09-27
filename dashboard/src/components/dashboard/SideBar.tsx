'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getUserDetails } from '@/services/users';
import {
    LayoutDashboard,
    Users,
    Package, // Para Inventory
    Settings,
    LogOut,
    ShoppingCart, // Para Orders
    Building2, // Assuming you have an icon for Warehouse, like Building2 or similar
    // Importa más iconos si los necesitas
} from 'lucide-react';
import React from 'react';

// Tipos para los datos del usuario actualizados
interface UserData {
    fullName: string;
    role: 'admin' | 'deliver' | 'manager' | 'dispatcher' | string; // Roles más específicos
    warehouseId?: string; // ID del almacén para Manager y Dispatcher (útil para el futuro)
    // ... otros campos que pueda tener
}

// Componente para los enlaces de la barra lateral (sin cambios)
const SidebarLink = ({ href, icon, children, active = false }: { href: string, icon: React.ReactNode, children: React.ReactNode, active?: boolean }) => (
    <Link
        href={href}
        className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${active ? 'bg-blue-100 text-blue-700 dark:bg-gray-700 dark:text-white' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'}`}
    >
        {icon}
        {children}
    </Link>
);

// Componente para el perfil de usuario (sin cambios, pero UserData es más específico)
const UserProfile = ({ data, isPending, isError }: { data?: UserData, isPending: boolean, isError: boolean }) => {
    if (isPending) return <div className="h-10 w-full animate-pulse rounded-lg bg-gray-300 dark:bg-gray-700"></div>;
    if (isError) return <div className="text-xs text-red-500">Error loading user</div>;

    if (data) {
        const initials = data.fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
        return (
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white font-bold">{initials}</div>
                <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{data.fullName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{data.role}</p>
                </div>
            </div>
        );
    }
    return null;
};

// --- Definición de los enlaces de navegación y sus roles permitidos ---
// Actualizado para incluir 'Orders' y los nuevos roles
const navigationLinksConfig = [
    {
        href: '/dashboard',
        icon: <LayoutDashboard className="h-4 w-4" />,
        text: 'Dashboard',
        // Todos los roles autenticados pueden ver el Dashboard principal
        allowedRoles: ['admin', 'deliver', 'manager', 'dispatcher'],
    },
    {
        href: '/dashboard/orders', // Nueva ruta para Orders
        icon: <ShoppingCart className="h-4 w-4" />,
        text: 'Orders',
        // Deliver, Manager, Admin, Dispatcher pueden ver Orders
        // La lógica de qué órdenes ven se manejará dentro de la página /dashboard/orders
        allowedRoles: ['admin', 'deliver', 'manager', 'dispatcher'],
    },
    {
        href: '/dashboard/inventory',
        icon: <Package className="h-4 w-4" />,
        text: 'Inventory',
        // Manager, Admin, Dispatcher pueden ver Inventory
        allowedRoles: ['admin', 'manager', 'dispatcher'],
    },
    { // NUEVA RUTA PARA WAREHOUSE
        href: '/dashboard/warehouses',
        icon: <Building2 className="h-4 w-4" />, // O el icono que prefieras para Warehouse
        text: 'Warehouse',
        // Solo Admin puede ver Warehouse Management
        allowedRoles: ['admin'],
    },
    {
        href: '/dashboard/users', // Users típicamente es solo para Admin
        icon: <Users className="h-4 w-4" />,
        text: 'Users',
        allowedRoles: ['admin'],
    },
];

// Enlaces de utilidad (como Settings)
const utilityLinksConfig = [
    {
        href: '/dashboard/settings',
        icon: <Settings className="h-4 w-4" />,
        text: 'Settings',
        // Admin tiene acceso a Settings. Otros roles podrían tener acceso a configuraciones limitadas.
        // Por ahora, lo dejamos para admin, puedes expandirlo si es necesario.
        allowedRoles: ['admin', 'dispatcher', 'deliver', 'manager'],
    },
];


// --- Componente principal de la Sidebar ---
export default function DashboardSidebar({ onLinkClick }: { onLinkClick?: () => void }) {
    const pathname = usePathname();

    const userEmail = typeof window !== 'undefined' ? localStorage.getItem('userEmail') : null;
    const { data: userData, isPending: isUserPending, isError: isUserError } = useQuery<UserData, Error>({
        queryKey: ['userDetails', userEmail],
        queryFn: () => getUserDetails(userEmail!),
        enabled: !!userEmail,
    });

    const userRole = userData?.role;

    const handleLinkClick = () => {
        if (onLinkClick) {
            onLinkClick();
        }
    };

    const visibleNavigationLinks = isUserPending || isUserError || !userRole
        ? [] // No mostrar enlaces si el usuario está cargando, hay error, o no hay rol
        : navigationLinksConfig.filter(link => userRole && link.allowedRoles.includes(userRole));

    const visibleUtilityLinks = isUserPending || isUserError || !userRole
        ? []
        : utilityLinksConfig.filter(link => userRole && link.allowedRoles.includes(userRole));

    return (
        <div className="flex h-full max-h-screen flex-col gap-2 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
            <div className="flex h-16 items-center border-b border-gray-200 dark:border-gray-800 px-6">
                <Link href="/" className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                    <svg className="h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5-10-5-10 5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                    <span>Dashroute</span>
                </Link>
            </div>

            {/* Renderiza la navegación principal si hay enlaces visibles */}
            {visibleNavigationLinks.length > 0 ? (
                <nav className="flex-1 overflow-auto py-4 px-4 text-sm font-medium" onClick={handleLinkClick}>
                    <ul className="space-y-1">
                        {visibleNavigationLinks.map(link => (
                            <li key={link.href}>
                                <SidebarLink
                                    href={link.href}
                                    icon={link.icon}
                                    active={pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href))}
                                >
                                    {link.text}
                                </SidebarLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            ) : (
                <div className="flex-1 p-4 text-xs text-gray-500 dark:text-gray-400">
                    {isUserPending ? 'Loading navigation...' : 'No navigation links available.'}
                </div>
            )}


            <div className="mt-auto p-4 border-t border-gray-200 dark:border-gray-800">
                <div className="mb-4">
                    <UserProfile data={userData} isPending={isUserPending} isError={isUserError} />
                </div>
                <ul className="space-y-1" onClick={handleLinkClick}>
                    {/* Renderiza los enlaces de utilidad filtrados */}
                    {visibleUtilityLinks.map(link => (
                         <li key={link.href}>
                            <SidebarLink
                                href={link.href}
                                icon={link.icon}
                                active={pathname.startsWith(link.href)}
                            >
                                {link.text}
                            </SidebarLink>
                        </li>
                    ))}
                    {/* El enlace de Logout siempre es visible para cualquier usuario logueado y cargado */}
                    {userData && !isUserPending && !isUserError && (
                        <li>
                            <Link
                                href="/auth/logout"
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-red-500 transition-all hover:bg-red-50 dark:hover:bg-red-900/50"
                            >
                                <LogOut className="h-4 w-4" />
                                Logout
                            </Link>
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
};