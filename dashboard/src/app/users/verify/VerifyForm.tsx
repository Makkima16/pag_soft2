'use client';

import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import AnimatedSlideToRightButton from '@/components/ui/AnimatedButton';
import ThemeToggle from '@/components/ui/ThemeHomeToggle';
import { verify } from '@/services/users';

export default function VerifyForm() {
    const [code, setCode] = useState('');
    const [, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const searchParams = useSearchParams();
    const router = useRouter();

    const [userEmail, setUserEmail] = useState<string | null>(null);

    useEffect(() => {
        const emailFromParams = searchParams.get('email');
        if (emailFromParams) {
            setUserEmail(emailFromParams);
        } else {
            toast.error("No se proporcionó un correo para la verificación.");
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!userEmail) {
            toast.error('Correo electrónico no disponible para verificación.');
            setError('Correo electrónico no disponible para verificación.');
            return;
        }
        if (code.length !== 6) {
            toast.error('El código debe tener 6 caracteres.');
            setError('El código debe tener 6 caracteres.');
            return;
        }

        setLoading(true);
        try {
            await verify(userEmail, code);
            toast.success('Inicio de sesión exitoso');
            router.push(`/`);
        } catch (apiError: unknown) {
            let message = 'Hubo un problema al iniciar sesión.';
            if (apiError instanceof Error) {
                message = apiError.message;
            }
            toast.error(message);
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className='min-h-screen flex items-center justify-center dt-bg-background'>
            <div className='w-full max-w-md dt-bg-background-inner rounded-lg shadow-lg border dt-border-low-opacity p-6 sm:p-8'>
                <Link href='/auth/login' className="dt-text-primary hover:underline">← Volver al inicio de sesión</Link>
                <h2 className='text-xl font-bold leading-tight tracking-tight dt-text-title md:text-2xl mt-4 mb-6'>
                    Enter the verification code
                </h2>
                {userEmail && (
                    <p className="mb-4 dt-text-low-opacity text-sm">
                        Hemos enviado un código a <span className="font-medium dt-text-title">{userEmail}</span>.
                    </p>
                )}
                <form onSubmit={handleSubmit} className='space-y-4 md:space-y-6'>
                    <div>
                        <label htmlFor='code' className='block mb-2 text-sm font-medium dt-text-title'>
                            Verification Code
                        </label>
                        <input
                            type='text'
                            name='code'
                            id='code'
                            placeholder='XXXXXX'
                            value={code}
                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                            required
                            maxLength={6}
                            autoComplete="one-time-code"
                            inputMode="numeric"
                            pattern="[A-Za-z0-9]{6}"
                            className='dt-bg-background border dt-border-low-opacity dt-text-title sm:text-sm rounded-lg block w-full p-2.5 tracking-[0.3em] text-center placeholder:tracking-normal placeholder:text-center placeholder:text-[rgb(var(--dt-color-text-low-opacity))] focus:dt-border-primary focus:ring-1 focus:ring-[rgb(var(--dt-color-primary))] outline-none'
                        />
                    </div>
                    <AnimatedSlideToRightButton
                        type='submit'
                        disabled={loading}
                        className='w-full font-medium rounded-lg text-sm px-5 py-2.5 text-center flex items-center justify-center bg-black'
                        hoverBgColor='bg-blue-700'
                    >
                        {loading ? 'VERIFING...' : 'VERIFY'}
                    </AnimatedSlideToRightButton>
                </form>
            </div>
            <div className='fixed bottom-4 right-4'>
                <ThemeToggle />
            </div>
        </section>
    );
}
