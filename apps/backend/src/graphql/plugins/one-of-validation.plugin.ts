import {
  GraphQLError,
  GraphQLInputObjectType,
  Kind,
  TypeInfo,
  ValidationContext,
  ASTVisitor,
  getNamedType,
  isInputObjectType,
} from 'graphql';

/**
 * Creates a GraphQL validation rule that validates @oneOf input types.
 * Ensures exactly one field is provided for input types marked with @oneOf extension.
 */
export const oneOfValidationRule = (
  context: ValidationContext,
): ASTVisitor => {
  const schema = context.getSchema();
  const typeInfo = new TypeInfo(schema);

  // Get all input types marked with @oneOf
  const oneOfTypes = new Set<string>();
  const typeMap = schema.getTypeMap();

  for (const [typeName, type] of Object.entries(typeMap)) {
    if (type instanceof GraphQLInputObjectType) {
      const extensions = type.extensions;
      if (extensions && 'oneOf' in extensions && extensions.oneOf === true) {
        oneOfTypes.add(typeName);
      }
    }
  }

  return {
    enter(node) {
      typeInfo.enter(node);
    },
    leave(node) {
      typeInfo.leave(node);
    },
    ObjectValue: {
      enter(node) {
        typeInfo.enter(node);
      },
      leave(node) {
        const inputType = typeInfo.getInputType();
        typeInfo.leave(node);

        if (!inputType) {
          return;
        }

        const namedType = getNamedType(inputType);
        if (!namedType || !isInputObjectType(namedType)) {
          return;
        }

        const typeName = namedType.name;
        if (!oneOfTypes.has(typeName)) {
          return;
        }

        // Count non-null fields
        const nonNullFields = node.fields.filter((field) => {
          return field.value.kind !== Kind.NULL;
        });

        if (nonNullFields.length !== 1) {
          context.reportError(
            new GraphQLError(
              `Input type "${typeName}" requires exactly one field to be provided, but ${nonNullFields.length} were provided.`,
              {
                nodes: node,
                extensions: {
                  code: 'BAD_USER_INPUT',
                },
              },
            ),
          );
        }
      },
    },
  };
};
