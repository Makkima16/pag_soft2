'use client';

import { HTMLMotionProps, motion, Variants } from 'framer-motion';
import React, { ReactNode } from 'react';

interface AnimatedButtonProps extends HTMLMotionProps<'button'> {
	children: ReactNode;
	className?: string;
	hoverBgColor?: string;
	initialBgColor?: string;
}

const hoverBackgroundVariants: Variants = {
	initial: { x: '-100%' },
	hover: { x: '0%' },
};

export default function AnimatedSlideToRightButton({
	children,
	className = '',
	hoverBgColor = 'dt-bg-primary',
	...props
}: AnimatedButtonProps) {
	return (
		<motion.button
			className={`relative overflow-hidden group py-3 px-8 cursor-pointer bg-black dark:bg-white ${className}`}
			whileHover='hover'
			initial='initial'
			{...props}
		>
			<motion.div
				className={`absolute inset-0 z-0 ${hoverBgColor}`}
				variants={hoverBackgroundVariants}
				transition={{ duration: 0.2, ease: 'easeInOut' }}
			/>
			<span className='relative z-10 text-white dark:text-black  group-hover:dark:text-white'>
				{children}
			</span>
		</motion.button>
	);
}
