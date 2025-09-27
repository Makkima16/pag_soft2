import localFont from 'next/font/local';

export const NeueMontserrat = localFont({
	src: [
		{
			path: '../assets/fonts/PPNeueMontreal-Thin.woff2',
			weight: '100',
			style: 'normal',
		},
		{
			path: '../assets/fonts/PPNeueMontreal-Book.woff2',
			weight: '400',
			style: 'normal',
		},
		{
			path: '../assets/fonts/PPNeueMontreal-Italic.woff2',
			weight: '400',
			style: 'italic',
		},
		{
			path: '../assets/fonts/PPNeueMontreal-SemiBolditalic.woff2',
			weight: '600',
			style: 'italic',
		},
		{
			path: '../assets/fonts/PPNeueMontreal-Bold.woff2',
			weight: '700',
			style: 'normal',
		},
	],
	variable: '--font-neue-montreal',
	display: 'swap',
});

export const Roobert = localFont({
	src: [
		{
			path: '../assets/fonts/Roobert-Light.woff2',
			weight: '300',
			style: 'normal',
		},
		{
			path: '../assets/fonts/Roobert-Regular.woff2',
			weight: '400',
			style: 'normal',
		},
		{
			path: '../assets/fonts/Roobert-Medium.woff2',
			weight: '500',
			style: 'normal',
		},
		{
			path: '../assets/fonts/Roobert-SemiBold.woff2',
			weight: '600',
			style: 'normal',
		},
		{
			path: '../assets/fonts/Roobert-Bold.woff2',
			weight: '700',
			style: 'normal',
		},
		{
			path: '../assets/fonts/Roobert-Heavy.woff2',
			weight: '800',
			style: 'normal',
		},
	],
	variable: '--font-roobert',
	display: 'swap',
});
