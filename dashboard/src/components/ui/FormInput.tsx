import { InputHTMLAttributes } from 'react';

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
	label: string;
	id: string;
	name: string;
	error?: string | null | undefined;
}

export default function FormInput({
	label,
	id,
	name,
	type = 'text',
	error,
	disabled,
	...props
}: FormInputProps) {
	return (
		<div className={`mb-4`}>
			<label
				htmlFor={id}
				className={`block text-sm font-medium dt-text-low-opacity`}
			>
				{label}
			</label>
			<input
				id={id}
				name={name}
				type={type}
				disabled={disabled}
				className={`${
					error
						? 'border-red-500 focus:ring-red-500 focus:border-red-500'
						: 'dt-border-low-opacity'
				}`}
				{...props}
			/>
			{error && <p className='mt-1 text-xs text-red-500'>{error}</p>}
		</div>
	);
}
