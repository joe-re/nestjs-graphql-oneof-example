import { Extensions } from '@nestjs/graphql';

/**
 * Marker decorator for @oneOf input types.
 * Used in combination with OneOfValidationPlugin to enforce
 * that exactly one field is provided in the input.
 */
export const OneOf = () => Extensions({ oneOf: true });
