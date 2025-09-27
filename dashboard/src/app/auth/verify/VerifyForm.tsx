// src/components/VerifyForm.tsx
'use client'; // 👈 ¡MUY IMPORTANTE! Esta línea debe estar al inicio del archivo.

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation'; // Importa useSearchParams de next/navigation
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useMutation } from '@tanstack/react-query';
import { verifyCode } from '@/services/auth'; // Ajusta la ruta si es necesario
import AnimatedSlideToRightButton from '@/components/ui/AnimatedButton'; // Ajusta la ruta si es necesario

interface VerifySuccessResponse {
    access_token: string;
}

// Puedes nombrarlo VerifyForm o VerifyFormComponent, solo asegúrate de que el nombre coincida al importar
export default function VerifyFormComponent() {
    const [code, setCode] = useState('');
    const router = useRouter();
    const searchParams = useSearchParams(); // ✅ Hook usado aquí

    const userEmail = searchParams.get('email');

    const { mutate: performVerification, isPending } = useMutation({
        mutationKey: ['verifyUser'],
        mutationFn: (verificationData: { email: string; code: string }) =>
            verifyCode(verificationData.email, verificationData.code),
        onSuccess: (response: VerifySuccessResponse) => {
            toast.success('Código verificado con éxito');
            if (response?.access_token && userEmail) {
                localStorage.setItem('bearerToken', response.access_token);
                localStorage.setItem('userEmail', userEmail);
            } else {
                toast.error('No se recibió un token de acceso.');
                return;
            }
            setTimeout(() => {
                router.push(`/`);
            }, 1500);
        },
        onError: (error: Error) => {
            toast.error(error.message || 'El código de verificación es incorrecto o ha expirado.');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!userEmail) {
            toast.error('No se encontró un correo para la verificación. Por favor, vuelve a iniciar sesión.');
            return;
        }
        if (code.length !== 6) {
            toast.error('El código debe contener 6 caracteres.');
            return;
        }
        performVerification({ email: userEmail, code });
    };

    return (
        <div className='w-full max-w-md dt-bg-background-inner rounded-lg shadow-lg border dt-border-low-opacity p-6 sm:p-8'>
            <Link href='/auth/login' className="dt-text-primary hover:underline">← Volver al inicio de sesión</Link>
            <h2 className='text-xl font-bold leading-tight tracking-tight dt-text-title md:text-2xl mt-4 mb-6'>
                Ingresa el código de verificación
            </h2>
            {userEmail ? (
                <p className="mb-4 dt-text-low-opacity text-sm">
                    Hemos enviado un código a <span className="font-medium dt-text-title">{userEmail}</span>.
                </p>
            ) : (
                <p className="mb-4 text-red-500 text-sm">
                    No se pudo obtener el email. Intenta iniciar sesión de nuevo.
                </p>
            )}
            <form onSubmit={handleSubmit} className='space-y-4 md:space-y-6'>
                <div>
                    <label htmlFor='code' className='block mb-2 text-sm font-medium dt-text-title'>
                        Código de Verificación
                    </label>
                    <input
                        type='text'
                        name='code'
                        id='code'
                        placeholder='XXXXXX'
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase().trim())}
                        required
                        maxLength={6}
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        pattern="\w{6}"
                        className='dt-bg-background border dt-border-low-opacity dt-text-title sm:text-sm rounded-lg block w-full p-2.5 tracking-[0.3em] text-center placeholder:tracking-normal placeholder:text-center placeholder:text-[rgb(var(--dt-color-text-low-opacity))] focus:dt-border-primary focus:ring-1 focus:ring-[rgb(var(--dt-color-primary))] outline-none'
                    />
                </div>
                <AnimatedSlideToRightButton
                    type='submit'
                    disabled={isPending || !userEmail}
                    className='w-full font-medium rounded-lg text-sm px-5 py-2.5 text-center flex items-center justify-center dt-bg-primary text-white'
                >
                    {isPending ? 'VERIFICANDO...' : 'VERIFICAR'}
                </AnimatedSlideToRightButton>
            </form>
        </div>
    );
}