'use client';

import { useState, useEffect, useRef } from 'react'; // Added useRef
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation'; // Added for redirection
import { getUserDetails } from '@/services/users';
import { User } from '@/types/users.type';
import AnimatedSlideToRightButton from '../ui/AnimatedButton';
import { LogOut } from 'lucide-react'; // Icon for logout

const HamburgerIcon = ({ open }: { open: boolean }) => (
    <svg
        className="w-6 h-6 dt-text-primary"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
        stroke="currentColor"
    >
        {open ? (
            <path d="M6 18L18 6M6 6l12 12" />
        ) : (
            <path d="M4 6h16M4 12h16m-7 6h7" />
        )}
    </svg>
);

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
    const [showUserActions, setShowUserActions] = useState(false); // For desktop dropdown
    const queryClient = useQueryClient();
    const router = useRouter();
    const userActionsRef = useRef<HTMLDivElement>(null); // For click outside

    // Effect to get user email from localStorage on mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedEmail = localStorage.getItem('userEmail');
            setCurrentUserEmail(storedEmail);
        }
    }, []);

    const { data: userData, isPending: isUserPending, isError: isUserError, error } = useQuery<User, Error>({
        queryKey: ['userDetailsNavbar', currentUserEmail],
        queryFn: async () => {
            if (!currentUserEmail) throw new Error("No email provided");
            return getUserDetails(currentUserEmail);
        },
        enabled: !!currentUserEmail,
        retry: (failureCount: number, error: unknown) => {
            if (error instanceof Error && (error.message?.includes('404') || error.message?.includes('failed with status 404'))) {
                return false;
            }
            return failureCount < 2;
        }
    });

    // Effect to handle user fetch error
    useEffect(() => {
        if (isUserError && currentUserEmail) {
            console.error('Failed to fetch user details for navbar:', error?.message);
            if (typeof window !== 'undefined') {
                const emailWithError = currentUserEmail; // Capture email before it's nulled
                localStorage.removeItem('userEmail');
                setCurrentUserEmail(null);
                queryClient.invalidateQueries({ queryKey: ['userDetailsNavbar', emailWithError] });
                queryClient.removeQueries({ queryKey: ['userDetailsNavbar', emailWithError] }); // Clean up cache for this user
            }
        }
    }, [isUserError, currentUserEmail, error, queryClient]);


    // Effect for clicking outside user actions dropdown
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (userActionsRef.current && !userActionsRef.current.contains(event.target as Node)) {
                setShowUserActions(false);
            }
        }
        if (showUserActions) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showUserActions]);


    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
    const closeMobileMenu = () => setIsMobileMenuOpen(false);
    const toggleUserActions = () => setShowUserActions(!showUserActions);

    const handleLogout = () => {
        if (typeof window !== 'undefined') {
            const emailToLogout = currentUserEmail;
            localStorage.removeItem('userEmail');
            setCurrentUserEmail(null);
            setShowUserActions(false); // Close dropdown
            closeMobileMenu(); // Close mobile menu if open

            // Invalidate and remove queries associated with the logged-out user
            if (emailToLogout) {
                queryClient.invalidateQueries({ queryKey: ['userDetailsNavbar', emailToLogout] });
                queryClient.removeQueries({ queryKey: ['userDetailsNavbar', emailToLogout] });
                // Also invalidate the sidebar user details if it uses a similar key structure
                queryClient.invalidateQueries({ queryKey: ['userDetails', emailToLogout] });
                queryClient.removeQueries({ queryKey: ['userDetails', emailToLogout] });
            }
            
            router.push('/'); // Redirect to homepage or login
        }
    };

    // --- Desktop Auth Section ---
    let authSectionContent;
    if (isUserPending && currentUserEmail) {
        authSectionContent = <div className="flex items-center"><span className="text-sm dt-text-body animate-pulse">Loading...</span></div>;
    } else if (userData && !isUserError) {
        authSectionContent = (
            <div className="relative" ref={userActionsRef}>
                <button
                    onClick={toggleUserActions}
                    className="flex items-center text-sm font-medium dt-text-body hover:dt-text-primary transition-colors focus:outline-none"
                >
                    {`Hi, ${userData.fullName.split(' ')[0]}`}
                    <svg className={`w-4 h-4 ml-1 transition-transform duration-200 ${showUserActions ? 'transform rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                {showUserActions && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border dark:border-gray-700">
                        <Link
                            href="/dashboard"
                            className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                            onClick={() => setShowUserActions(false)}
                        >
                            Dashboard
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                )}
            </div>
        );
    } else {
        authSectionContent = (
            <Link href="/auth/login">
                <AnimatedSlideToRightButton initialBgColor="bg-white" className="py-2 px-4 text-sm" type="button">
                    Sign Up
                </AnimatedSlideToRightButton>
            </Link>
        );
    }

    // --- Mobile Auth Section ---
    let mobileAuthSectionContent;
    if (isUserPending && currentUserEmail) {
        mobileAuthSectionContent = <span className="block px-3 py-2 rounded-md text-base font-medium dt-text-body animate-pulse">Loading...</span>;
    } else if (userData && !isUserError) {
        mobileAuthSectionContent = (
            <>
                <Link
                    href="/dashboard"
                    className="block px-3 py-2 rounded-md text-base font-medium dt-text-body hover:dt-text-primary hover:dt-bg-secondary-hover"
                    onClick={closeMobileMenu}
                >
                    {`Hi, ${userData.fullName.split(' ')[0]}`}
                </Link>
                <button
                    onClick={handleLogout} // handleLogout already calls closeMobileMenu
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50 hover:dt-text-primary hover:dt-bg-secondary-hover"
                >
                    <LogOut className="w-4 h-4" />
                    Logout
                </button>
            </>
        );
    } else {
        mobileAuthSectionContent = (
            <Link
                href="/auth/register"
                className="block px-3 py-2 rounded-md text-base font-medium dt-text-body hover:dt-text-primary hover:dt-bg-secondary-hover"
                onClick={closeMobileMenu}
            >
                Sign Up
            </Link>
        );
    }

    return (
        <nav className="dt-bg-background border-b-2 dt-border-primary shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex-shrink-0">
                        <Link href="/" className="text-xl md:text-2xl font-bold dt-text-title hover:dt-text-primary transition-colors">
                            Dashroute
                        </Link>
                    </div>

                    <div className="hidden md:flex items-center space-x-6">
                        <Link href="/track-order" className="text-sm font-medium dt-text-body hover:dt-text-primary transition-colors">
                            Track order
                        </Link>
                        {authSectionContent}
                    </div>

                    <div className="md:hidden flex items-center">
                        <button
                            onClick={toggleMobileMenu}
                            type="button"
                            className="inline-flex items-center justify-center p-2 rounded-md dt-text-primary hover:dt-text-title hover:dt-bg-secondary-hover focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                            aria-controls="mobile-menu"
                            aria-expanded={isMobileMenuOpen}
                        >
                            <span className="sr-only">Open main menu</span>
                            <HamburgerIcon open={isMobileMenuOpen} />
                        </button>
                    </div>
                </div>
            </div>

            {isMobileMenuOpen && (
                <div className="md:hidden dt-bg-background border-t dt-border-low-opacity" id="mobile-menu">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        <Link
                            href="/track-order"
                            className="block px-3 py-2 rounded-md text-base font-medium dt-text-body hover:dt-text-primary hover:dt-bg-secondary-hover"
                            onClick={closeMobileMenu}
                        >
                            Track order
                        </Link>
                        {mobileAuthSectionContent}
                    </div>
                </div>
            )}
        </nav>
    );
}