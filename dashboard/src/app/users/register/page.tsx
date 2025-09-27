'use client';

import Link from 'next/link';
import { useState } from 'react';
import { registerUser } from '@/services/users'; // Asegúrate que la ruta y los parámetros sean correctos
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import AnimatedSlideToRightButton from '@/components/ui/AnimatedButton';
import ThemeToggle from '@/components/ui/ThemeHomeToggle';

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [, setError] = useState<string | null>(null);
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setName] = useState('');
    const [lastname, setLastName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
		try {
            await registerUser(firstName, lastname, email, phoneNumber, password);
			toast.success('Inicio de sesión exitoso');
			router.push(`/users/verify?email=${encodeURIComponent(email)}`); // O la ruta deseada post-verificación
			} catch (apiError: unknown) {
			console.error('Error al iniciar sesión:', apiError);

			let message = 'Hubo un problema al iniciar sesión.';

			if (apiError instanceof Error) {
				message = apiError.message;
		}

			toast.error(message);
			setError(message); // Guardar el error para mostrarlo en la UI si es necesario
		} finally {
			setLoading(false);
		}
    };

    return (
        <section className='min-h-screen flex items-center justify-center dt-bg-background'>
            <div
                className='w-full max-w-md dt-bg-background-inner rounded-lg shadow border dt-border-low-opacity p-6 sm:p-8'
            >
                <Link href='/' className="dt-text-primary hover:underline">← Volver</Link>
                <br />

                <h2
                    className='text-xl font-bold leading-tight tracking-tight dt-text-title md:text-2xl mb-6'
                >
                    Sign up
                </h2>
                <form onSubmit={handleSubmit} className='space-y-4 md:space-y-2'>
                    {/* Fila para Nombre y Apellido */}
                    <div className="flex flex-col sm:flex-row sm:space-x-4"> {/* Contenedor para la fila, responsivo */}
                        <div className="sm:w-1/2 mb-4 sm:mb-0"> {/* Contenedor para el campo Nombre */}
                            <label
                                htmlFor='name'
                                className='block mb-2 text-sm font-medium dt-text-title'
                            >
                                Name
                            </label>
                            <input
                                type='text'
                                name='name'
                                id='name'
                                placeholder='Your Name'
                                value={firstName}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className='dt-bg-background border dt-border-low-opacity dt-text-title sm:text-sm rounded-lg block w-full p-2.5 placeholder:text-[rgb(var(--dt-color-text-low-opacity))] focus:dt-border-primary focus:ring-1 focus:ring-[rgb(var(--dt-color-primary))] outline-none'
                            />
                        </div>
                        <div className="sm:w-1/2"> {/* Contenedor para el campo Apellido */}
                            <label
                                htmlFor='lastname'
                                className='block mb-2 text-sm font-medium dt-text-title'
                            >
                                Last Name
                            </label>
                            <input
                                type='text'
                                name='lastname'
                                id='lastname'
                                placeholder='Your Last Name'
                                value={lastname}
                                onChange={(e) => setLastName(e.target.value)}
                                required
                                className='dt-bg-background border dt-border-low-opacity dt-text-title sm:text-sm rounded-lg block w-full p-2.5 placeholder:text-[rgb(var(--dt-color-text-low-opacity))] focus:dt-border-primary focus:ring-1 focus:ring-[rgb(var(--dt-color-primary))] outline-none'
                            />
                        </div>
                    </div>

                    {/* Campo Email */}
                    <div>
                        <label
                            htmlFor='email'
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
                            className='dt-bg-background border dt-border-low-opacity dt-text-title sm:text-sm rounded-lg block w-full p-2.5 placeholder:text-[rgb(var(--dt-color-text-low-opacity))] focus:dt-border-primary focus:ring-1 focus:ring-[rgb(var(--dt-color-primary))] outline-none'
                        />
                    </div>
                    {/* Campo Teléfono */}
                    <div>
                        <label
                            htmlFor='phoneNumber'
                            className='block mb-2 text-sm font-medium dt-text-title'
                        >
                            Your telephone
                        </label>
                        <input
                            type='tel'
                            name='phoneNumber'
                            id='phoneNumber'
                            placeholder='Phone Number'
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            required
                            className='dt-bg-background border dt-border-low-opacity dt-text-title sm:text-sm rounded-lg block w-full p-2.5 placeholder:text-[rgb(var(--dt-color-text-low-opacity))] focus:dt-border-primary focus:ring-1 focus:ring-[rgb(var(--dt-color-primary))] outline-none'
                        />
                    </div>
                    {/* Campo Contraseña */}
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
								className='w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600'
                            />
                            <label
                                htmlFor='remember'
								className='ml-2 text-sm font-medium text-primary-600 dark:text-gray-300'
                            >
                                Remember me
                            </label>
                        </div>
                        <a
                            href='#'
							className='text-sm font-medium text-blue-500 hover:underline dark:text-blue-500'
                        >
                            Forgot password?
                        </a>
                    </div>

							<AnimatedSlideToRightButton
								type='submit'
								disabled={loading}
								className='w-full font-medium rounded-lg text-sm px-5 py-2.5 text-center flex items-center justify-center bg-black' // Clases para el estado inicial y layout
								hoverBgColor='bg-blue-700' // Color del fondo deslizante en hover
							>
								{loading ? 'Iniciando...' : 'Sign in'} {/* Texto del botón */}
							</AnimatedSlideToRightButton>
					<p className='text-sm font-medium text-primary-600 dark:text-gray-400'>
                        Do you already have an account?{' '}
                        <Link
                            href='/auth/login'
							className='text-sm font-medium hover:underline text-blue-600  dark:text-blue-500'
                        >
                            Sign in
                        </Link>
                    </p>
                </form>
            </div>
            <div className='fixed bottom-4 right-4'>
                <ThemeToggle />
            </div>
        </section>
    );
}