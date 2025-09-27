'use client';

import './globals.css';

import { NeueMontserrat, Roobert } from './fonts';
import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const [queryClient] = useState(() => new QueryClient());

	return (
		<html
			lang='en'
			className={`${NeueMontserrat.variable} ${Roobert.variable} antialiased`}
			suppressHydrationWarning
		>
			<body>
				<QueryClientProvider client={queryClient}>
					<ThemeProvider attribute='class' defaultTheme='system' enableSystem>
						{children}
					</ThemeProvider>
						
					<ReactQueryDevtools initialIsOpen={true} position={'top'} />
				</QueryClientProvider>
			</body>
		</html>
	);
}
