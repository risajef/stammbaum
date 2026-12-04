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

const branchDocument: FamilyTreeDocument = {
  schemaVersion: 1,
  persons: [
    person('child'), person('father', 'man'), person('mother', 'woman'),
    person('grandmother', 'woman'), person('grandfather', 'man'), person('older', 'man'),
    person('elsewhere'),
  ],
  relationships: [
    parent('father-child', 'father', 'child'),
    parent('mother-child', 'mother', 'child'),
    parent('grandmother-father', 'grandmother', 'father'),
    parent('grandfather-father', 'grandfather', 'father'),
    parent('older-grandmother', 'older', 'grandmother'),
  ],
}

const generationTracks = () => screen.getAllByRole('group', { name: 'Belegte und freie Vorfahrenplätze' })
const lineageBands = (track: HTMLElement) => [...track.querySelectorAll<HTMLElement>('.ancestor-completeness-band')]

describe('ancestor completeness', () => {
  it('widens the line towards the root and confines older ancestors and free slots to the selected quarter', () => {
    render(<AncestorCompleteness document={branchDocument} anchorId="child" selectedPersonId="grandmother" onPersonClick={() => {}} />)

    expect(screen.getByText('«Child Test»')).toHaveClass('ancestor-completeness-anchor--lineage')
    expect(screen.getByRole('button', { name: 'Father Test' })).toHaveClass('ancestor-completeness-slot--lineage')
    expect(screen.getByRole('button', { name: 'Grandmother Test' })).toHaveClass('ancestor-completeness-slot--selected')
    const older = screen.getByRole('button', { name: 'Older Test' })
    expect(older).toHaveClass('ancestor-completeness-slot--lineage')
    expect(older).toHaveStyle({ left: '25%', width: '12.5%' })
    expect(screen.getByRole('button', { name: 'Grandfather Test' })).not.toHaveClass('ancestor-completeness-slot--lineage')
    expect(screen.getByRole('button', { name: 'Mother Test' })).not.toHaveClass('ancestor-completeness-slot--lineage')

    const [parents, grandparents, olderGeneration, emptyGeneration] = generationTracks()
    expect(lineageBands(parents)[0]).toHaveStyle({ left: '0%', width: '50%' })
    expect(lineageBands(grandparents)[0]).toHaveStyle({ left: '25%', width: '25%' })
    expect(lineageBands(olderGeneration)[0]).toHaveStyle({ left: '25%', width: '25%' })
    expect(lineageBands(emptyGeneration)[0]).toHaveStyle({ left: '25%', width: '25%' })
    expect(lineageBands(olderGeneration)[0]).toHaveAttribute('aria-hidden', 'true')
    expect(olderGeneration.querySelectorAll('button')).toHaveLength(1)
  })

  it('marks every row when selecting the root and removes bands on deselection or unrelated selection', () => {
    const document = { ...branchDocument, persons: [...branchDocument.persons, person('unrelated')] }
    const show = (selectedPersonId: string | null) =>
      <AncestorCompleteness document={document} anchorId="child" selectedPersonId={selectedPersonId} onPersonClick={() => {}} />
    const { rerender } = render(show('grandmother'))
    rerender(show('child'))
    expect(screen.getByText('«Child Test»')).toHaveClass(
      'ancestor-completeness-anchor--lineage', 'ancestor-completeness-anchor--selected',
    )
    for (const track of generationTracks()) {
      expect(lineageBands(track)).toHaveLength(1)
      expect(lineageBands(track)[0]).toHaveStyle({ left: '0%', width: '100%' })
      track.querySelectorAll('button').forEach((slot) => expect(slot).toHaveClass('ancestor-completeness-slot--lineage'))
    }

    for (const selection of [null, 'unrelated']) {
      rerender(show('grandmother'))
      rerender(show(selection))
      expect(screen.getByText('«Child Test»')).not.toHaveClass('ancestor-completeness-anchor--lineage')
      expect(generationTracks().flatMap(lineageBands)).toHaveLength(0)
    }
  })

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
      expect(slot).toHaveClass('ancestor-completeness-slot--lineage')
    })
    expect(screen.getByRole('button', { name: 'Mother Test' })).toHaveClass('ancestor-completeness-slot--lineage')
    expect(generationTracks().map((track) => lineageBands(track).length)).toEqual([2, 3, 3, 3])

    fireEvent.click(screen.getByRole('button', { name: 'Mother Test' }))

    expect(screen.getByRole('button', { name: 'Mother Test' })).toHaveClass(
      'ancestor-completeness-slot--selected',
    )
    selectedGrandmotherSlots.forEach((slot) => {
      expect(slot).not.toHaveClass('ancestor-completeness-slot--selected')
    })
  })
})
