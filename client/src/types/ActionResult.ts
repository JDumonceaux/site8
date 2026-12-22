/**
 * Result of a form action: whether it succeeded, and a message to show.
 */
export type ActionResult = {
  readonly message?: string;
  readonly success?: boolean;
};
