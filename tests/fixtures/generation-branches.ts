import type { FamilyTreeDocument, Person, Relationship } from '../../src/domain/types'

const people = new Map<string, Person>()
const relationships: Relationship[] = []
const addPerson = (id: string, gender: Person['gender']) => {
  people.set(id, {
    id, gender, firstName: id.toUpperCase(), lastName: 'Test',
    birthYear: null, deathYear: null, position: null,
  })
}

const connect = (fromId: string, toId: string, type: Relationship['type'] = 'parent-child') => {
  relationships.push({ id: `${fromId}-${toId}`, type, fromId, toId, status: 'explicit', sourceUrl: null })
}

for (const child of ['a', 'b', 'c']) {
  addPerson(child, child === 'a' ? 'man' : 'woman')
  for (const parent of ['m', 'f']) {
    const parentId = child + parent
    addPerson(parentId, parent === 'm' ? 'woman' : 'man')
    connect(parentId, child)
    for (const grandparent of ['m', 'f']) {
      const grandparentId = parentId + grandparent
      addPerson(grandparentId, grandparent === 'm' ? 'woman' : 'man')
      connect(grandparentId, parentId)
    }
    connect(parentId + 'm', parentId + 'f', 'marriage')
  }
  connect(child + 'm', child + 'f', 'marriage')
}
connect('b', 'a', 'marriage')

// This document order produced parents B, C, A above children A, B, C.
const documentOrder = [
  'bfm', 'bmf', 'bff', 'a', 'bmm', 'cff', 'cf', 'cmm', 'afm', 'amm', 'bf',
  'bm', 'amf', 'af', 'cmf', 'b', 'cfm', 'c', 'aff', 'am', 'cm',
]

export const generationBranches: FamilyTreeDocument = {
  schemaVersion: 1,
  persons: documentOrder.map((id) => people.get(id)!),
  relationships,
}
