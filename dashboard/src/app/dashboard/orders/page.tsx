'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useQuery, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
    PlusCircle,
    Search,
    Package as PackageIcon,
    CalendarDays,
    MoreVertical,
    MapPin,
    User, // Para Client ID
    Info, // Para Status y Code
} from 'lucide-react';

// --- SERVICIOS Y TIPOS ---
import { getUserDetails } from '@/services/users';
import { ordersServices } from '@/services/orders';
import { dealerAssignmentApiService } from '@/services/dealerAssignment';

// Interfaz base para una orden
export interface GenericOrder {
    orderId: number; // Clave principal, debe ser única y existir
    status: string;
    date: string;
    clientId: string;
    code: string;
    orderLocation?: string;
    customerName?: string;
    itemDescription?: string;
    priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
    value?: number;
    weightKg?: number;
    estimatedDeliveryDate?: string;
}

// Tipo para UserData
interface UserData {
    id?: string;
    fullName: string;
    role: 'admin' | 'deliver' | 'manager' | 'dispatcher' | string;
    warehouseId?: string;
}


interface OrderCardProps {
  order: GenericOrder;
}

// --- OrderCard Component ---
const OrderCard: React.FC<OrderCardProps> = ({ order }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };
        if (menuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [menuOpen]);

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });
        } catch { return "Invalid Date"; }
    };
    
    const statusStyles: { [key: string]: string } = {
        PENDIENTE: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-700/30 dark:text-yellow-300',
        PROCESANDO: 'bg-blue-100 text-blue-700 dark:bg-blue-700/30 dark:text-blue-300',
        ENVIADO: 'bg-green-100 text-green-700 dark:bg-green-700/30 dark:text-green-300',
        ENTREGADO: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-700/30 dark:text-emerald-300',
        CANCELADO: 'bg-red-100 text-red-700 dark:bg-red-700/30 dark:text-red-300',
    };
    const currentStatusStyle = order.status ? statusStyles[order.status.toUpperCase()] || 'bg-slate-100 text-slate-700 dark:bg-slate-600 dark:text-slate-200' : 'bg-slate-100 text-slate-700 dark:bg-slate-600 dark:text-slate-200';

    return (
        <div className="bg-white dark:bg-slate-800 shadow-md dark:shadow-slate-700/50 rounded-lg p-4 flex flex-col justify-between min-h-[200px] border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
            <div>
                <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 pr-2">
                        {order.code || `ID: ${order.orderId}`}
                    </h3>
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 p-1 -m-1 rounded-full"
                            aria-label="Order actions"
                        >
                            <MoreVertical size={18} />
                        </button>
                        {menuOpen && (
                            <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-slate-700 rounded-md shadow-xl z-10 border border-slate-200 dark:border-slate-600 py-1">
                                <p className="px-3 py-1.5 text-xs text-slate-400 dark:text-slate-500 text-center italic">Actions</p>
                            </div>
                        )}
                    </div>
                </div>
                <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200 mb-3">
                    <div className="flex items-center">
                        <Info size={15} className="mr-2 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                        <span>Status: </span>
                        <span className={`ml-1.5 px-2 py-0.5 text-xs font-semibold rounded-full ${currentStatusStyle}`}>
                            {order.status || 'N/A'}
                        </span>
                    </div>
                     {order.orderLocation && (
                        <div className="flex items-center">
                            <MapPin size={15} className="mr-2 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                            <span className="truncate">Location: {order.orderLocation}</span>
                        </div>
                    )}
                    {order.clientId && (
                         <div className="flex items-center">
                            <User size={15} className="mr-2 text-slate-500 dark:text-slate-400 flex-shrink-0" />
                            <span>Client ID: {order.clientId}</span>
                        </div>
                    )}
                </div>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-700 pt-2 mt-auto">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center" title={`Order Date: ${formatDate(order.date)}`}>
                        <CalendarDays size={13} className="mr-1.5 flex-shrink-0" />
                        {formatDate(order.date)}
                    </span>
                </div>
            </div>
        </div>
    );
};

// --- Tipo que realmente devuelve tu servicio orders. Este debe coincidir con tu order.type.ts ---
interface OrderFromServiceAPI {
    orderId: number;
    status: string;
    date: string;
    clientId: string; // Importante: con 'e' si así viene de la API
    code: string;
    orderLocation?: string; // Si la API lo devuelve
    // Otros campos que la API pueda devolver y quieras usar...
    customerName?: string;
    itemDescription?: string;
    priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
    value?: number;
    weightKg?: number;
    estimatedDeliveryDate?: string;
}


const OrdersPageContent: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [clientUserEmail, setClientUserEmail] = useState<string | null>(null);
    const [isClientReady, setIsClientReady] = useState(false);

    useEffect(() => {
        const emailFromStorage = localStorage.getItem('userEmail');
        setClientUserEmail(emailFromStorage);
        setIsClientReady(true); 
    }, []); 

    const { 
        data: userData, 
        isLoading: isLoadingUser, 
        isError: isErrorUser,
        error: userErrorObject
    } = useQuery<UserData, Error, UserData, readonly unknown[]>({
        queryKey: ['userDetails', clientUserEmail], 
        queryFn: () => {
            if (!clientUserEmail) throw new Error("User email not found for fetching details.");
            return getUserDetails(clientUserEmail);
        },
        enabled: isClientReady && !!clientUserEmail, 
        retry: 1, 
    });

    const userRole = userData?.role;
    const currentUserId = userData?.id;
    const [, setOrdersErrorForLogging] = useState<Error | null>(null);

    const { 
        data: ordersToDisplay, 
        isLoading: isLoadingOrders, 
        isError: isErrorOrders, 
        error: queryErrorOrders, 
        isFetching: isFetchingOrders 
    } = useQuery<GenericOrder[], Error, GenericOrder[], readonly unknown[]>({ 
        queryKey: ['ordersForRole', userRole, currentUserId, isClientReady], 
        queryFn: async (): Promise<GenericOrder[]> => {
            if (!isClientReady || !userRole || isLoadingUser || isErrorUser) return []; 
            
            let serviceData: OrderFromServiceAPI[] = []; 

            if (userRole === 'admin' || userRole === 'manager' || userRole === 'dispatcher') {
                serviceData = await ordersServices.getOrders() as OrderFromServiceAPI[];
            } else if (userRole === 'deliver') {
                if (!currentUserId) return [];
                const allAssignments = await dealerAssignmentApiService.getAllDealerAssignments();
                const myAssignments = allAssignments.filter(assignment => assignment.dealerId === currentUserId);
                if (myAssignments.length === 0) return [];
                const myOrderIds = myAssignments.map(assignment => assignment.orderId);
                
                const allOrdersFromServiceForDeliver = await ordersServices.getOrders() as OrderFromServiceAPI[];
                serviceData = allOrdersFromServiceForDeliver.filter(order =>
                    myOrderIds.includes(order.orderId.toString())
                );
            }

            return serviceData.map((orderFromAPI: OrderFromServiceAPI): GenericOrder => {
                const { clientId, ...restOfApiData } = orderFromAPI;
                return {
                    ...restOfApiData, // orderId, status, date, code, orderLocation (si existe), etc.
                    clientId: clientId, // Mapeo crucial
                };
            });
        },
        enabled: isClientReady && !!userData && !!userRole && !isLoadingUser && !isErrorUser && (userRole !== 'deliver' || !!currentUserId),
    });

    useEffect(() => {
        if (isErrorOrders && queryErrorOrders) {
            console.error("Error fetching orders (from useEffect):", queryErrorOrders.message);
            setOrdersErrorForLogging(queryErrorOrders);
        } else {
            setOrdersErrorForLogging(null);
        }
    }, [isErrorOrders, queryErrorOrders]);
    
    const filteredOrders = (ordersToDisplay || []).filter((order: GenericOrder) => 
        (order.code && order.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.clientId && order.clientId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.status && order.status.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.orderLocation && order.orderLocation.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (!isClientReady) {
        return (
            <div className="p-6 text-orange-500 text-center">
                User details not available. Please log in again.
            </div>
        );
    }

    if (isLoadingUser && clientUserEmail) {
        return <div className="p-6 text-center text-slate-500 dark:text-slate-400">Loading user data...</div>;
    }

    if (isErrorUser && userErrorObject) {
        return <div className="p-6 text-red-500 text-center">Error loading user details: {userErrorObject.message}</div>;
    }
    
    if (!clientUserEmail && !isLoadingUser) {
        return <div className="p-6 text-orange-500 text-center">User details not available. Please log in again.</div>;
    }

    if (clientUserEmail && !userData && !isLoadingUser && !isErrorUser) {
        return <div className="p-6 text-orange-500 text-center">Could not retrieve user details. Please try again.</div>;
    }
    
    if (!userData) {
        return <div className="p-6 text-orange-500 text-center">User information is unavailable. Please refresh or try logging in again.</div>;
    }

    return (
        <div className="p-4 md:p-6 bg-slate-100 dark:bg-slate-900 min-h-screen">
            <div className="mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Orders Management</h2>
                {userData && (
                     <p className="text-slate-600 dark:text-slate-400 mt-1">
                        Welcome, <span className="font-semibold">{userData.fullName}</span>!
                        Role: <span className="font-semibold capitalize">{userRole}</span>.
                    </p>
                )}
            </div>

            <div className="mb-6 p-3 md:p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4 border border-slate-200 dark:border-slate-700">
                <div className="relative w-full md:flex-grow max-w-xs lg:max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search by Code, Client ID, Status..."
                        className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700 dark:text-white"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900">
                        <PlusCircle size={16} /> New Order
                    </button>
                </div>
            </div>
            
            {isLoadingOrders && <div className="text-center py-10 text-slate-500 dark:text-slate-400">Loading orders...</div>}
            
            {isFetchingOrders && !isLoadingOrders && <div className="text-xs text-blue-600 dark:text-blue-400 mb-2 text-center">Updating orders...</div>}

            {isErrorOrders && (
                 <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-lg shadow border border-slate-200 dark:border-slate-700">
                    <PackageIcon size={40} className="mx-auto text-slate-400 dark:text-slate-500 mb-3" />
                    <p className="text-slate-700 dark:text-slate-300 text-md font-semibold">
                        Unable to Load Orders
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                        There was a problem fetching the order information. Please try refreshing the page or contact support if the issue persists.
                    </p>
                </div>
            )}

            {!isLoadingOrders && !isErrorOrders && filteredOrders && filteredOrders.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
                    {filteredOrders.map((order: GenericOrder, index: number) => {
                        // --- INICIO: Depuración para el warning de la key ---
                        // Descomenta las siguientes líneas para ver qué valores se están usando como key.
                        // console.log(`Rendering OrderCard: key=${order.orderId}, code=${order.code}, index=${index}`);
                        // if (order.orderId === undefined || order.orderId === null) {
                        //   console.warn(`WARNING: Order with code ${order.code || 'N/A'} (index ${index}) has undefined/null orderId! This will cause key issues.`);
                        // }
                        // --- FIN: Depuración para el warning de la key ---
                        return <OrderCard key={order.orderId ?? `order-fallback-${index}`} order={order} />;
                    })}
                </div>
            )}

            {!isLoadingOrders && !isErrorOrders && (!filteredOrders || filteredOrders.length === 0) && (
                 <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-lg shadow border border-slate-200 dark:border-slate-700">
                    <PackageIcon size={40} className="mx-auto text-slate-400 dark:text-slate-500 mb-3" />
                    <p className="text-slate-700 dark:text-slate-300 text-md font-semibold">No Orders Found</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                        {searchTerm ? "Try adjusting your search terms." : "There are no orders matching the current criteria."}
                    </p>
                </div>
            )}
        </div>
    );
};

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            staleTime: 5 * 60 * 1000,
            retry: 1, 
        },
    },
});

const OrdersPageWithProvider: React.FC = () => {
    return (
        <QueryClientProvider client={queryClient}>
            <OrdersPageContent />
        </QueryClientProvider>
    );
};

export default OrdersPageWithProvider;