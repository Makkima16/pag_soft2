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

export default function AnimatedMediumHoverButton({
	children,
	className = '',
	...props
}: AnimatedButtonProps) {
	return (
		<motion.button
			className={`relative overflow-hidden py-3 px-8 cursor-pointer bg-transparent dt-text-white ${className}`}
			whileHover='hover'
			initial='initial'
			{...props}
		>
			<div className='relative overflow-hidden'>
				<motion.div
					className={`absolute inset-0 z-10 dt-bg-primary-light dark:dt-bg-primary`}
					variants={hoverBackgroundVariants}
					transition={{ duration: 0.2, ease: 'easeInOut' }}
				/>

				<span className='relative z-20'>{children}</span>
			</div>
		</motion.button>
	);
}
