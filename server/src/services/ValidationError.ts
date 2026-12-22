type ValidationErrorOptions = ErrorOptions & {
	readonly validationErrors: string[];
};

/**
 * Custom validation error with detailed validation messages
 */
export class ValidationError extends Error {
	public readonly validationErrors: string[];

	public constructor(message: string, options: ValidationErrorOptions) {
		super(message, options);
		this.name = "ValidationError";
		this.validationErrors = options.validationErrors;
	}
}
