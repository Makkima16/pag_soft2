// app/login/page.tsx
'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { loginWithEmail } from '@/services/auth';
import AnimatedSlideToRightButton from '@/components/ui/AnimatedButton';
import ThemeToggle from '@/components/ui/ThemeHomeToggle';

export default function LoginPage() {
    const [email, setEmail] = useState(''); // Valor inicial para pruebas si lo deseas
    const [password, setPassword] = useState(''); // Valor inicial para pruebas
    const router = useRouter();

    const { mutate: performLogin, isPending } = useMutation({
        // La función que se ejecutará
        mutationKey: ['loginWithEmail'], // <-- Añade también la key aquí

        mutationFn: () => loginWithEmail(email, password),

        // Se ejecuta cuando la mutación es exitosa
        onSuccess: () => {
            toast.success('Inicio de sesión exitoso');
            setTimeout(() => {
                router.push(`/auth/verify?email=${encodeURIComponent(email)}`);
            }, 1500); // Redirigir después de 1.5 segundos
        },

        // Se ejecuta si la mutación falla
        onError: (error: Error) => {
            toast.error(error.message || 'Hubo un problema al iniciar sesión.');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error("Por favor, ingresa tu correo y contraseña.");
            return;
        }
        performLogin(); // Ejecutamos la mutación
    };

    return (
        // Aplicamos dt-bg-background a la sección principal
        <section className='min-h-screen flex items-center justify-center dt-bg-background'>
            <div
                // Usamos dt-bg-background-inner para el contenedor del formulario
                // y dt-border-low-opacity para el borde temático.
                className='w-full max-w-md dt-bg-background-inner rounded-lg shadow-lg border dt-border-low-opacity p-6 sm:p-8'
            >
                <Link href='/' className="dt-text-primary hover:underline">← Volver</Link>
                <br />
                <h2
                    // dt-text-title para el encabezado principal
                    className='text-xl font-bold leading-tight tracking-tight dt-text-title md:text-2xl mt-4 mb-6' // Añadido mt-4 para consistencia
                >
                    Sign in to your account
                </h2>
                <form onSubmit={handleSubmit} className='space-y-4 md:space-y-6'> {/* Ajustado md:space-y-6 para consistencia */}
                    <div>
                        <label
                            htmlFor='email'
                            // dt-text-title para las etiquetas
                            className='block mb-2 text-sm font-medium dt-text-title'
                        >
                            Your email
                        </label>
                        <input
                            type='email'
                            name='email'
                            id='email'
                            placeholder='name@company.com'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            // Estilos de input temáticos
                            className='dt-bg-background border dt-border-low-opacity dt-text-title sm:text-sm rounded-lg block w-full p-2.5 placeholder:text-[rgb(var(--dt-color-text-low-opacity))] focus:dt-border-primary focus:ring-1 focus:ring-[rgb(var(--dt-color-primary))] outline-none'
                        />
                    </div>
                    <div>
                        <label
                            htmlFor='password'
                            className='block mb-2 text-sm font-medium dt-text-title'
                        >
                            Password
                        </label>
                        <input
                            type='password'
                            name='password'
                            id='password'
                            placeholder='••••••••'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className='dt-bg-background border dt-border-low-opacity dt-text-title sm:text-sm rounded-lg block w-full p-2.5 placeholder:text-[rgb(var(--dt-color-text-low-opacity))] focus:dt-border-primary focus:ring-1 focus:ring-[rgb(var(--dt-color-primary))] outline-none'
                        />
                    </div>

                    <div className='flex items-center justify-between'>
                        <div className='flex items-center'>
                            <input
                                id='remember'
                                type='checkbox'
                                // Estilos temáticos para el checkbox
                                className='w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600' // Considera reemplazar estas clases con tus variables de tema si es posible
                            />
                            <label
                                htmlFor='remember'
                                // Usamos dt-text-low-opacity para el label del checkbox
                                className='ml-2 text-sm font-medium dt-text-low-opacity' // Ajustado para usar tu variable de tema si aplica, o mantener la actual
                            >
                                Remember me
                            </label>
                        </div>
                        <a
                            href='#' // Debería ser un Link a la página de recuperación de contraseña
                            // dt-text-primary para el enlace de "Forgot password?"
                            className='text-sm font-medium text-blue-500 hover:underline dark:text-blue-500' // Considera usar dt-text-primary aquí
                        >
                            Forgot password?
                        </a>
                    </div>

                    <AnimatedSlideToRightButton
                        type='submit'
                        disabled={isPending}
                        className='w-full font-medium rounded-lg text-sm px-5 py-2.5 text-center flex items-center justify-center dt-bg-primary text-white'
                    >
                        {isPending ? 'Iniciando sesión...' : 'Iniciar sesión'}
                    </AnimatedSlideToRightButton>

                    <p className='text-sm font-medium dt-text-low-opacity'> {/* Ajustado para usar dt-text-low-opacity */}
                        Don’t have an account yet?{' '}
                        <Link
                            href='/users/register' // Ruta a la página de registro
                            // Enlace de registro con color primario
                            className='text-sm font-medium hover:underline text-blue-600 dark:text-blue-500' // Considera dt-text-primary
                        >
                            Sign up
                        </Link>
                    </p>
                </form>
            </div>
            <div className='fixed bottom-4 right-4'> {/* Posicionamiento del ThemeToggle */}
                <ThemeToggle />
            </div>
        </section>
    );
}