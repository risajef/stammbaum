import type { DomainError, FamilyTreeDocument } from './types'
import { comparePartialDates, isValidPartialDate } from './life-date'
import { getRelationshipOrigin } from './relationship-origin'

const error = (code: string, message: string, entityId?: string): DomainError => ({
  code,
  message,
  entityId,
})

const isValidSourceUrl = (sourceUrl: string) => {
  try {
    const parsedUrl = new URL(sourceUrl.trim())
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:'
  } catch {
    return false
  }
}

export const validateFamilyTreeDocument = (
  document: FamilyTreeDocument,
): DomainError | null => {
  if (document.schemaVersion !== 1) {
    return error('unsupported-schema-version', 'Die YAML-Schema-Version wird nicht unterstützt.')
  }

  const personsById = new Map(document.persons.map((person) => [person.id, person]))
  const relationshipsById = new Map(document.relationships.map((relationship) => [relationship.id, relationship]))
  const marriages = new Set(document.relationships.filter((r) => r.type === 'marriage').map((r) => JSON.stringify([r.fromId, r.toId].sort())))
  const personIds = new Set<string>()
  for (const person of document.persons) {
    if (!person.id) return error('invalid-person-id', 'Die Personen-ID darf nicht leer sein.')
    if (person.position && (!Number.isFinite(person.position.x) || !Number.isFinite(person.position.y))) {
      return error('invalid-position', 'Die Position muss aus endlichen Zahlen bestehen.', person.id)
    }
    if (personIds.has(person.id)) {
      return error('duplicate-person-id', 'Eine Personen-ID kommt mehrfach vor.', person.id)
    }
    personIds.add(person.id)

    if (!person.firstName.trim() || !person.lastName.trim()) {
      return error('invalid-person-name', 'Vor- und Nachname müssen ausgefüllt sein.', person.id)
    }

    if (
      person.gender !== null &&
      person.gender !== 'woman' &&
      person.gender !== 'man'
    ) {
      return error('invalid-gender', 'Das Geschlecht muss Frau oder Mann sein.', person.id)
    }

    if (!isValidPartialDate(person.birthYear) || !isValidPartialDate(person.deathYear)) {
      return error(
        'invalid-date',
        'Lebensdaten müssen im Format YYYY, YYYY-MM oder YYYY-MM-DD angegeben werden.',
        person.id,
      )
    }

    if (
      person.birthYear !== null &&
      person.deathYear !== null &&
      comparePartialDates(person.deathYear, person.birthYear) === -1
    ) {
      return error(
        'invalid-life-span',
        'Das Todesdatum darf nicht vor dem Geburtsdatum liegen.',
        person.id,
      )
    }
  }

  const relationshipIds = new Set<string>()
  const marriagePairs = new Set<string>()
  const parentChildPairs = new Set<string>()
  for (const relationship of document.relationships) {
    if (!relationship.id) return error('invalid-relationship-id', 'Die Beziehungs-ID darf nicht leer sein.')
    if (relationshipIds.has(relationship.id)) {
      return error(
        'duplicate-relationship-id',
        'Eine Beziehungs-ID kommt mehrfach vor.',
        relationship.id,
      )
    }
    relationshipIds.add(relationship.id)

    if (!personIds.has(relationship.fromId) || !personIds.has(relationship.toId)) {
      return error(
        'relationship-person-not-found',
        'Eine Beziehung verweist auf eine unbekannte Person.',
        relationship.id,
      )
    }

    if (relationship.fromId === relationship.toId) {
      return error(
        'self-relationship',
        'Eine Beziehung darf nicht auf dieselbe Person zeigen.',
        relationship.id,
      )
    }

    if (relationship.status !== 'explicit' && relationship.status !== 'inferred') {
      return error('invalid-status', 'Der Beziehungsstatus ist ungültig.', relationship.id)
    }

    if (
      relationship.origin !== undefined &&
      relationship.origin !== 'manual' &&
      relationship.origin !== 'automatic-inference'
    ) {
      return error('invalid-origin', 'Die Beziehungsherkunft ist ungültig.', relationship.id)
    }

    if (relationship.type === 'marriage') {
      if (!isValidPartialDate(relationship.startDate)) {
        return error(
          'invalid-date',
          'Das Ehebeginn-Datum muss im Format YYYY, YYYY-MM oder YYYY-MM-DD angegeben werden.',
          relationship.id,
        )
      }

      if (relationship.startDate !== null && relationship.startDate !== undefined) {
        for (const personId of [relationship.fromId, relationship.toId]) {
          const deathDate = personsById.get(personId)?.deathYear
          if (
            deathDate !== null &&
            deathDate !== undefined &&
            comparePartialDates(deathDate, relationship.startDate) === -1
          ) {
            return error(
              'invalid-marriage-span',
              'Das Eheende darf nicht vor dem Ehebeginn liegen.',
              relationship.id,
            )
          }
        }
      }
    }

    if (relationship.sourceUrl !== null && !isValidSourceUrl(relationship.sourceUrl)) {
      return error(
        'invalid-source-url',
        'Die Quelle muss eine gültige HTTP- oder HTTPS-URL sein.',
        relationship.id,
      )
    }

    if (relationship.inferredFrom) {
      if (relationship.status !== 'inferred' || relationship.type !== 'parent-child') {
        return error(
          'invalid-inference',
          'Automatische Beziehungen müssen geschlussfolgerte Eltern-Kind-Beziehungen sein.',
          relationship.id,
        )
      }

      const sourceRelationship = relationshipsById.get(relationship.inferredFrom.sourceRelationshipId)
      if (
        relationship.inferredFrom.rule !== 'spouse-parent' ||
        !sourceRelationship ||
        sourceRelationship.type !== 'parent-child' ||
        sourceRelationship.inferredFrom ||
        sourceRelationship.toId !== relationship.toId ||
        sourceRelationship.fromId === relationship.fromId
      ) {
        return error(
          'invalid-inference',
          'Die automatische Herkunft der Beziehung ist ungültig.',
          relationship.id,
        )
      }

      const hasSourceMarriage = marriages.has(JSON.stringify([sourceRelationship.fromId, relationship.fromId].sort()))
      if (!hasSourceMarriage) {
        return error(
          'invalid-inference',
          'Die automatische Elternschaft verweist auf keine bestehende Ehe.',
          relationship.id,
        )
      }
    }

    if (getRelationshipOrigin(relationship) === 'automatic-inference' && !relationship.inferredFrom) {
      return error(
        'invalid-inference',
        'Automatische Beziehungen müssen eine gültige Ableitungsquelle besitzen.',
        relationship.id,
      )
    }

    if (relationship.type === 'marriage') {
      const woman = personsById.get(relationship.fromId)
      const man = personsById.get(relationship.toId)
      if (woman?.gender !== 'woman' || man?.gender !== 'man') {
        return error(
          'invalid-marriage-role',
          'Eine Ehe muss von einer Frau zu einem Mann zeigen.',
          relationship.id,
        )
      }

      const key = JSON.stringify([relationship.fromId, relationship.toId].sort())
      if (marriagePairs.has(key)) {
        return error('duplicate-relationship', 'Eine Ehe kommt mehrfach vor.', relationship.id)
      }
      marriagePairs.add(key)
    }

    if (relationship.type === 'parent-child') {
      const key = JSON.stringify([relationship.fromId, relationship.toId])
      if (parentChildPairs.has(key)) {
        return error(
          'duplicate-relationship',
          'Eine Eltern-Kind-Beziehung kommt mehrfach vor.',
          relationship.id,
        )
      }
      parentChildPairs.add(key)
    }
  }

  return validateAncestry(document)
}


export const validateAncestry = (document: FamilyTreeDocument): DomainError | null => {
  const children = new Map(document.persons.map(({ id }) => [id, new Set<string>()]))
  const indegree = new Map(document.persons.map(({ id }) => [id, 0]))
  for (const relationship of document.relationships) {
    if (relationship.type !== 'parent-child') continue
    const targets = children.get(relationship.fromId)
    if (!targets || !indegree.has(relationship.toId) || targets.has(relationship.toId)) continue
    targets.add(relationship.toId)
    const parentCount = (indegree.get(relationship.toId) ?? 0) + 1
    if (parentCount > 2) return error('too-many-parents', 'Ein Kind darf nicht mehr als zwei Eltern haben.', relationship.toId)
    indegree.set(relationship.toId, parentCount)
  }
  const pending = [...indegree].filter(([, count]) => count === 0).map(([id]) => id)
  let visited = 0
  for (let index = 0; index < pending.length; index += 1) {
    visited += 1
    for (const child of children.get(pending[index]) ?? []) {
      const remaining = (indegree.get(child) ?? 0) - 1
      indegree.set(child, remaining)
      if (remaining === 0) pending.push(child)
    }
  }
  return visited === document.persons.length ? null : error(
    'ancestry-cycle', 'Die Eltern-Kind-Beziehungen dürfen keinen Abstammungszyklus bilden.',
  )
}
