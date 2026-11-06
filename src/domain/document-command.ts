import { validateFamilyTreeDocument } from './document-validation'
import { synchronizeInferredRelationships } from './inference'
import type { FamilyTreeDocument, Result } from './types'

/** The commit boundary for domain mutations and already-parsed imports. */
export const finalizeDocument = (candidate: FamilyTreeDocument): Result<FamilyTreeDocument> => {
  const document = synchronizeInferredRelationships(candidate)
  const error = validateFamilyTreeDocument(document)
  return error ? { ok: false, error } : { ok: true, value: document }
}
