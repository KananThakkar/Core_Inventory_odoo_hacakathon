// Utility to safely convert a value that may be an object or array into an array.
// PostgREST returns an object instead of an array when there's a UNIQUE constraint
// on a FK column (like operation_id or product_id), since it infers a 1-to-1 relationship.
// This helper normalizes the value so all frontend code can safely use .map(), .reduce(), etc.

export function toArray(val) {
  if (!val) return []
  if (Array.isArray(val)) return val
  return [val]
}
