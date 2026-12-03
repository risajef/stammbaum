import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import type { FamilyTreeDocument, Person, Relationship } from '../domain/types'
import AncestorCompleteness from './AncestorCompleteness'

const person = (id: string, gender: Person['gender'] = null): Person => ({
  id,
  firstName: id[0]?.toUpperCase() + id.slice(1),
  lastName: 'Test',
  gender,
  birthYear: null,
  deathYear: null,
  position: null,
})

const parent = (id: string, fromId: string, toId: string): Relationship => ({
  id,
  type: 'parent-child',
  fromId,
  toId,
  status: 'explicit',
  sourceUrl: null,
})

describe('ancestor completeness', () => {
  it('highlights every occurrence of people repeated within and across generations', () => {
    const document: FamilyTreeDocument = {
      schemaVersion: 1,
      persons: [
        person('child'),
        person('father', 'man'),
        person('mother', 'woman'),
        person('grandmother', 'woman'),
        person('unique-ancestor', 'man'),
      ],
      relationships: [
        parent('father-child', 'father', 'child'),
        parent('mother-child', 'mother', 'child'),
        parent('father-mother', 'father', 'mother'),
        parent('grandmother-father', 'grandmother', 'father'),
        parent('unique-father', 'unique-ancestor', 'father'),
        parent('grandmother-mother', 'grandmother', 'mother'),
      ],
    }

    render(<AncestorCompleteness document={document} anchorId="child" onPersonClick={() => {}} />)

    const repeatedSlots = screen.getAllByRole('button', { name: /mehrfach im Stammbaum/ })
    const grandmotherSlots = screen.getAllByRole('button', { name: 'Grandmother Test (mehrfach im Stammbaum)' })
    const fatherSlots = screen.getAllByRole('button', { name: 'Father Test (mehrfach im Stammbaum)' })
    const uniqueSlot = screen.getByRole('button', { name: 'Mother Test' })

    expect(repeatedSlots.length).toBeGreaterThan(2)
    expect(grandmotherSlots.length).toBeGreaterThan(1)
    expect(fatherSlots.length).toBeGreaterThan(1)
    repeatedSlots.forEach((slot) =>
      expect(slot).toHaveClass('ancestor-completeness-slot--repeated'),
    )
    expect(uniqueSlot).not.toHaveClass('ancestor-completeness-slot--repeated')
  })

  it('highlights every occurrence of the selected person and follows selection changes', () => {
    const document: FamilyTreeDocument = {
      schemaVersion: 1,
      persons: [
        person('child'),
        person('father', 'man'),
        person('mother', 'woman'),
        person('grandmother', 'woman'),
        person('unique-ancestor', 'man'),
      ],
      relationships: [
        parent('father-child', 'father', 'child'),
        parent('mother-child', 'mother', 'child'),
        parent('father-mother', 'father', 'mother'),
        parent('grandmother-father', 'grandmother', 'father'),
        parent('unique-father', 'unique-ancestor', 'father'),
        parent('grandmother-mother', 'grandmother', 'mother'),
      ],
    }

    function ControlledAncestorCompleteness() {
      const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null)

      return (
        <AncestorCompleteness
          document={document}
          anchorId="child"
          selectedPersonId={selectedPersonId}
          onPersonClick={setSelectedPersonId}
        />
      )
    }

    render(<ControlledAncestorCompleteness />)

    const grandmotherSlots = screen.getAllByRole('button', {
      name: 'Grandmother Test (mehrfach im Stammbaum)',
    })
    expect(grandmotherSlots.length).toBeGreaterThan(1)
    fireEvent.click(grandmotherSlots[0])

    const selectedGrandmotherSlots = screen.getAllByRole('button', {
      name: 'Grandmother Test (mehrfach im Stammbaum)',
    })
    selectedGrandmotherSlots.forEach((slot) => {
      expect(slot).toHaveClass('ancestor-completeness-slot--selected')
      expect(slot).toHaveClass('ancestor-completeness-slot--repeated')
    })

    fireEvent.click(screen.getByRole('button', { name: 'Mother Test' }))

    expect(screen.getByRole('button', { name: 'Mother Test' })).toHaveClass(
      'ancestor-completeness-slot--selected',
    )
    selectedGrandmotherSlots.forEach((slot) => {
      expect(slot).not.toHaveClass('ancestor-completeness-slot--selected')
    })
  })
})
