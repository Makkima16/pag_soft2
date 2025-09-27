// Añade 'use client' al inicio del archivo
'use client';

import Navbar from '@/components/home/Navbar';
import ThemeToggle from '@/components/ui/ThemeHomeToggle';
import { Fragment, useState, useEffect } from 'react';
import { Truck, ShieldCheck, Clock, MapPin, Star, Zap, Sun } from 'lucide-react';
import Link from 'next/link';
import { getUserDetails } from '@/services/users'; // Asegúrate que la ruta es correcta

// Tus componentes FeatureCard y ServiceCard permanecen igual...
const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string; }) => (
    <div className="bg-white/50 dark:bg-gray-800/50 p-6 rounded-lg text-center flex flex-col items-center border border-gray-200 dark:border-gray-700/50 shadow-sm">
        <div className="bg-gray-100 dark:bg-gray-700/60 p-3 rounded-full mb-4">
            {icon}
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
    </div>
);

const ServiceCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string; }) => (
    <div className="bg-gray-100/80 dark:bg-gray-800/50 p-8 rounded-lg text-center border border-gray-200 dark:border-gray-700/50 shadow-lg">
        <div className="mb-4">{icon}</div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-gray-600 dark:text-gray-400">{description}</p>
    </div>
);

export default function HomePage() {
    const [dashboardHref, setDashboardHref] = useState('/auth/login'); // Ruta por defecto
    const [isLoadingAuth, setIsLoadingAuth] = useState(true); // Estado para manejar la carga de la verificación

    useEffect(() => {
        // Función async para verificar el estado del usuario
        const checkUserStatus = async () => {
            if (typeof window !== 'undefined') {
                const userEmail = localStorage.getItem('userEmail');

                if (userEmail) {
                    try {
                        // Intenta obtener los detalles del usuario
                        await getUserDetails(userEmail);
                        // Si getUserDetails es exitoso (no lanza error), el usuario es válido
                        setDashboardHref('/dashboard');
                    } catch (error) {
                        // Si getUserDetails falla (ej. usuario no encontrado, error de red)
                        console.error('Failed to verify user details:', error);
                        localStorage.removeItem('userEmail'); // Elimina el email inválido
                        setDashboardHref('/auth/login'); // Dirige a login
                    }
                } else {
                    // No hay email en localStorage, dirige a login
                    setDashboardHref('/auth/login');
                }
            }
            setIsLoadingAuth(false); // Termina la carga
        };

        checkUserStatus();
    }, []); // Se ejecuta una vez al montar

    return (
        <Fragment>
            <Navbar />
            
            <main className="bg-gray-50 dark:bg-gray-900">
                <section className="py-20 md:py-32">
                    <div className="container mx-auto px-4 text-center flex flex-col items-center">
                        <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white max-w-4xl leading-tight">
                            Fast & reliable <span className="text-blue-600 dark:text-blue-500">package delivery</span> service
                        </h2>
                        <p className="mt-6 text-lg md:text-xl max-w-2xl text-gray-600 dark:text-gray-400">
                            Streamline your logistics operations with real-time tracking, automated route planning, and powerful analytics – from your first delivery to your millionth.
                        </p>
                        <div className="mt-8 flex flex-col sm:flex-row gap-4">
                            {isLoadingAuth ? (
                                <button 
                                    disabled 
                                    className="bg-gray-400 text-white font-semibold py-3 px-8 rounded-lg cursor-not-allowed"
                                >
                                    Loading...
                                </button>
                            ) : (
                                <Link 
                                    href={dashboardHref} 
                                    className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Access dashboard
                                </Link>
                            )}
                            <a href="/contact" className="bg-transparent border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-3 px-8 rounded-lg transition-colors dark:text-white dark:border-gray-600 dark:hover:bg-gray-800">
                                Contact
                            </a>
                        </div>
                    </div>
                </section>

                {/* Resto de tus secciones (Why Choose Us, Our Delivery Services) permanecen igual */}
                <section className="py-16 md:py-24 bg-white dark:bg-black/20">
                    <div className="container mx-auto px-4">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white text-center mb-12">
                            Why choose DashRoute for your deliveries?
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            <FeatureCard 
                                icon={<Truck size={24} className="text-blue-600 dark:text-blue-400" />}
                                title="Nationwide Coverage"
                                description="Calculate the most efficient delivery routes to save time and fuel costs."
                            />
                            <FeatureCard 
                                icon={<ShieldCheck size={24} className="text-blue-600 dark:text-blue-400" />}
                                title="Package Protection"
                                description="Your items are handled with care and protected throughout their journey."
                            />
                            <FeatureCard 
                                icon={<Clock size={24} className="text-blue-600 dark:text-blue-400" />}
                                title="On-Time Delivery"
                                description="We pride ourselves on punctuality and meeting delivery timeframes."
                            />
                            <FeatureCard 
                                icon={<MapPin size={24} className="text-blue-600 dark:text-blue-400" />}
                                title="Real-Time Tracking"
                                description="Monitor your package's journey from pickup to delivery with precise updates."
                            />
                        </div>
                    </div>
                </section>

                <section className="py-16 md:py-24">
                       <div className="container mx-auto px-4">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white text-center mb-12">
                                Our delivery services
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                               <ServiceCard
                                    icon={<Star size={32} className="mx-auto text-blue-600 dark:text-blue-400" />}
                                    title="Standard Delivery"
                                    description="Affordable shipping with reliable delivery within 3-5 business days."
                               />
                               <ServiceCard
                                    icon={<Zap size={32} className="mx-auto text-blue-600 dark:text-blue-400" />}
                                    title="Express Delivery"
                                    description="Fast shipping with guaranteed delivery within 1-2 business days."
                               />
                               <ServiceCard
                                    icon={<Sun size={32} className="mx-auto text-blue-600 dark:text-blue-400" />}
                                    title="Same-Day Delivery"
                                    description="Premium service with delivery on the same day for local shipments."
                               />
                            </div>
                        </div>
                </section>
            </main>

            <footer className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
                <div className="container mx-auto px-4 py-6 text-center md:text-right">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">© Dashroute 2025</p>
                </div>
            </footer>

            <div className="fixed bottom-4 right-4 z-50">
                   <ThemeToggle />
            </div>
        </Fragment>
    );
}