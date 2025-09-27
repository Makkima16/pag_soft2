'use client';

import { Sun, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
	const [mounted, setMounted] = useState(false);
	const { theme, setTheme } = useTheme();

	const toggleTheme = () => {
		if (theme === 'dark') {
			setTheme('light');
			return;
		}

		setTheme('dark');
	};

	useEffect(() => {
		setMounted(true);
	}, []);

	const iconContent = () => {
		if (!mounted) {
			return <span className='w-5 h-5' />;
		}
		if (theme === 'dark') {
			return (
				<span aria-label='Light Mode'>
					<Sun className='w-5 h-5' />
				</span>
			);
		}
		return (
			<span role='img' aria-label='Dark Mode'>
				<Moon className='w-5 h-5' />
			</span>
		);
	};

	// TODO: Add animation to the icon
	return (
		<button
			onClick={toggleTheme}
			className='fixed bottom-4 left-4 z-50 p-2 transition-colors border-2 border-low-opacity  cursor-pointer'
			aria-label='Toggle Theme'
		>
			{iconContent()}
		</button>
	);
}
