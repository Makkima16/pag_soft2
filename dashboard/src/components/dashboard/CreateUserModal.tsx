'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

type CreatedUser = NewUser & { id: number };

type UserRole = 'Admin' | 'Delivery' | 'Manager' | 'Dispatcher'; // <-- Roles actualizados

// Definimos los roles disponibles como un array para el select
const availableRoles: UserRole[] = ['Admin', 'Delivery', 'Manager', 'Dispatcher'];

// --- (INICIO) MOCKUP DE FUNCIÓN DE API ---
// Reemplaza esto con tu verdadera llamada al servicio para crear un usuario
type NewUser = {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    // Agrega aquí otros campos que tu backend necesite, como 'phone' o 'status' inicial
};

const createUserService = async (newUser: NewUser): Promise<CreatedUser> => {
    console.log('Attempting to create user:', newUser);
    // **AQUÍ VA TU LLAMADA REAL AL BACKEND**
    // Ejemplo:
    // const response = await fetch('/api/users/create', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(newUser),
    // });
    // if (!response.ok) {
    //     const errorData = await response.json();
    //     throw new Error(errorData.message || 'Failed to create user');
    // }
    // return response.json();

    // Simulación de éxito después de 1 segundo
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success(`Usuario ${newUser.fullName} creado (simulación)`);
    return { ...newUser, id: Math.random() }; // Devuelve el usuario creado (simulado)
};
// --- (FIN) MOCKUP DE FUNCIÓN DE API ---


interface CreateUserModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CreateUserModal({ isOpen, onClose }: CreateUserModalProps) {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>('Delivery'); // Rol por defecto

    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: createUserService,
        onSuccess: () => {
            toast.success('User created successfully!');
            queryClient.invalidateQueries({ queryKey: ['users'] }); // Invalida la caché de usuarios para refrescar la lista
            onClose(); // Cierra el modal
            // Resetea el formulario
            setFullName('');
            setEmail('');
            setPassword('');
            setRole('Delivery');
        },
        onError: (error: Error) => {
            toast.error(`Error: ${error.message}`);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!fullName || !email || !password || !role) {
            toast.error('Please fill in all fields.');
            return;
        }
        mutation.mutate({ fullName, email, password, role });
    };

    if (!isOpen) return null;

return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-xl shadow-2xl w-full max-w-md">
                {/* ... (título y botón de cierre sin cambios) ... */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create a user</h2>
                    <button 
                        onClick={onClose} 
                        className="p-1 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                        aria-label="Close modal"
                    >
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* ... (campos de fullName, email, password sin cambios) ... */}
                     <div>
                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                        <input
                            id="fullName"
                            type="text"
                            value={fullName} // Asumiendo que tienes estos estados definidos
                            onChange={(e) => setFullName(e.target.value)} // Asumiendo que tienes estos estados definidos
                            placeholder="Enter name"
                            required
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">User Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email} // Asumiendo que tienes estos estados definidos
                            onChange={(e) => setEmail(e.target.value)} // Asumiendo que tienes estos estados definidos
                            placeholder="Enter user email"
                            required
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password} // Asumiendo que tienes estos estados definidos
                            onChange={(e) => setPassword(e.target.value)} // Asumiendo que tienes estos estados definidos
                            placeholder="Enter password"
                            required
                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                        />
                    </div>
                    
                    {/* --- SECCIÓN DEL SELECT DE ROL MODIFICADA --- */}
                    <div>
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                        <div className="relative"> {/* Contenedor para posicionar la flecha */}
                            <select
                                id="role"
                                value={role} // Asumiendo que tienes este estado definido
                                onChange={(e) => setRole(e.target.value as UserRole)} // Asumiendo que tienes este estado definido
                                required
                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none appearance-none pr-10" // 'appearance-none' para quitar el estilo nativo y 'pr-10' para dar espacio a la flecha
                            >
                                {availableRoles.map(r => ( // Asumiendo que availableRoles está definido
                                    <option key={r} value={r}>{r}</option>
                                ))}
                            </select>
                            {/* Flecha SVG incrustada y posicionada */}
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700 dark:text-gray-400">
                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                    <path d="M5.516 7.548c.436-.446 1.043-.48 1.576 0L10 10.405l2.908-2.857c.533-.48 1.141-.446 1.574 0 .436.445.408 1.197 0 1.615-.406.418-4.695 4.502-4.695 4.502a1.095 1.095 0 01-1.576 0S5.516 9.581 5.516 9.163c0-.418.03-.73.516-1.615z"/>
                                </svg>
                            </div>
                        </div>
                    </div>
                    {/* --- FIN DE LA SECCIÓN MODIFICADA --- */}

                    <button
                        type="submit"
                        disabled={mutation.isPending} // Asumiendo que 'mutation' está definido
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-3 px-5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-70"
                    >
                        {mutation.isPending && <Loader2 size={18} className="animate-spin" />}
                        {mutation.isPending ? 'Creating...' : 'Create User'}
                    </button>
                </form>
            </div>
        </div>
    );

}