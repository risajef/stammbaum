import { validateFamilyTreeDocument } from './document-validation'
import { synchronizeInferredRelationships } from './inference'
import type { FamilyTreeDocument, Result } from './types'

/** The commit boundary for domain mutations and already-parsed imports. */
export const finalizeDocument = (candidate: FamilyTreeDocument): Result<FamilyTreeDocument> => {
  const invalidOrigin = candidate.relationships.find((relationship) =>
    relationship.origin === 'automatic-inference' && !relationship.inferredFrom)
  if (invalidOrigin) {
    return { ok: false, error: {
      code: 'invalid-inference',
      message: 'Automatische Beziehungen benötigen eine gültige Ableitungsquelle.',
      entityId: invalidOrigin.id,
    } }
  }
  const document = synchronizeInferredRelationships(candidate)
  const error = validateFamilyTreeDocument(document)
  return error ? { ok: false, error } : { ok: true, value: document }
}
