
export interface McpUserContext {
  userId: string;
}

export function createMcpContext(
  userId: string
): McpUserContext {

  if (
    typeof userId !== "string" ||
    !userId.trim()
  ) {
    throw new Error(
      "Authenticated user is required"
    );
  }

  return Object.freeze({
    userId
  });
}
