import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import App from './App'

const collapseTreeYaml = `schemaVersion: 1
persons:
  - id: mother
    firstName: Anna
    lastName: Weber
    gender: woman
    birthYear: 1900
    deathYear: null
    position: null
    originPlace: Siblingen
    occupation: Landwirtin
  - id: father
    firstName: Hans
    lastName: Weber
    gender: man
    birthYear: 1898
    deathYear: null
    position: null
    originPlace: Schaffhausen
    occupation: Metzger
  - id: child-a
    firstName: Lina
    lastName: Weber
    gender: woman
    birthYear: 1920
    deathYear: null
    position: null
  - id: child-b
    firstName: Mia
    lastName: Weber
    gender: woman
    birthYear: 1922
    deathYear: null
    position: null
    occupation: Bäcker
  - id: spouse
    firstName: Paul
    lastName: Weber
    gender: man
    birthYear: 1919
    deathYear: null
    position: null
  - id: grandchild
    firstName: Theo
    lastName: Weber
    gender: man
    birthYear: 1945
    deathYear: null
    position: null
    originPlace: Siblingen
    occupation: Bäcker
relationships:
  - id: marriage
    type: marriage
    fromId: mother
    toId: father
    status: explicit
    sourceUrl: null
  - id: mother-child-a
    type: parent-child
    fromId: mother
    toId: child-a
    status: explicit
    sourceUrl: null
  - id: father-child-a
    type: parent-child
    fromId: father
    toId: child-a
    status: explicit
    sourceUrl: null
  - id: mother-child-b
    type: parent-child
    fromId: mother
    toId: child-b
    status: explicit
    sourceUrl: null
  - id: father-child-b
    type: parent-child
    fromId: father
    toId: child-b
    status: explicit
    sourceUrl: null
  - id: child-a-marriage
    type: marriage
    fromId: child-a
    toId: spouse
    status: explicit
    sourceUrl: null
  - id: child-b-marriage
    type: marriage
    fromId: child-b
    toId: spouse
    status: explicit
    sourceUrl: null
  - id: child-a-grandchild
    type: parent-child
    fromId: child-a
    toId: grandchild
    status: explicit
    sourceUrl: null`

const duplicatePairsYaml = `schemaVersion: 1
persons:
  - id: anna-a
    firstName: Anna
    lastName: Weber
    gender: null
    birthYear: 1900-05-20
    deathYear: null
    position: null
  - id: anna-b
    firstName: Anna
    lastName: Weber
    gender: null
    birthYear: 1900-05-20
    deathYear: null
    position: null
  - id: berta-a
    firstName: Berta
    lastName: Weber
    gender: null
    birthYear: 1910-05
    deathYear: null
    position: null
  - id: berta-b
    firstName: Berta
    lastName: Weber
    gender: null
    birthYear: 1910-05-20
    deathYear: null
    position: null
  - id: clara-a
    firstName: Clara
    lastName: Weber
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: clara-b
    firstName: Clara
    lastName: Weber
    gender: null
    birthYear: null
    deathYear: null
    position: null
relationships: []`

const stubYamlOpen = (contents: string, name = 'children.yaml') => {
  vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([{
    getFile: async () => new File([contents], name, { type: 'text/yaml' }),
  }]))
}

const loadedCanvas = async (filename: string) => {
  await screen.findByText(`Geöffnet: ${filename}`)
  await waitFor(() => expect(document.querySelector('.person-node')).toBeInTheDocument())
}

const refreshTreeYaml = (includeGrandparent: boolean) => `schemaVersion: 1
persons:
  - id: anchor
    firstName: Anchor
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
    originPlace: Siblingen
  - id: parent
    firstName: Parent
    lastName: Test
    gender: woman
    birthYear: null
    deathYear: null
    position: null
    originPlace: Siblingen
  - id: other
    firstName: Other
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
    originPlace: Schaffhausen${includeGrandparent ? `
  - id: grandparent
    firstName: Grandparent
    lastName: Test
    gender: woman
    birthYear: null
    deathYear: null
    position: null
    originPlace: Siblingen` : ''}
relationships:
  - id: parent-anchor
    type: parent-child
    fromId: parent
    toId: anchor
    status: explicit
    sourceUrl: null${includeGrandparent ? `
  - id: grandparent-parent
    type: parent-child
    fromId: grandparent
    toId: parent
    status: explicit
    sourceUrl: null` : ''}`

const edgeById = async (id: string) => {
  await waitFor(() =>
    expect(document.querySelector(`[data-testid="rf__edge-${id}"]`)).toBeInTheDocument(),
  )
  return document.querySelector(`[data-testid="rf__edge-${id}"]`) as HTMLElement
}

const childGroupNode = () =>
  document.querySelector('[data-testid="child-group-node-children-group:marriage"]')

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('application workbench', () => {
  it('refreshes the current file and preserves the direct-ancestor view and selection', async () => {
    let contents = refreshTreeYaml(false)
    const handle = {
      getFile: vi.fn(async () => new File([contents], 'family.yaml', { type: 'text/yaml' })),
    }
    vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([handle]))

    render(<App />)
    const refreshButton = screen.getByRole('button', { name: 'Aktualisieren' })
    expect(refreshButton).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('family.yaml')
    expect(refreshButton).toBeEnabled()

    fireEvent.change(screen.getByRole('combobox', { name: 'Ortschaft' }), {
      target: { value: 'Siblingen' },
    })
    fireEvent.click(await screen.findByText('Anchor Test'))
    fireEvent.click(screen.getByRole('button', { name: 'Direkte Vorfahren' }))
    fireEvent.change(screen.getByLabelText('Personensuche'), { target: { value: 'Anchor' } })
    fireEvent.change(screen.getByLabelText('Färbe nach'), { target: { value: 'originPlace' } })
    fireEvent.click(screen.getByRole('button', { name: 'Federungsansicht' }))
    expect(screen.getByText('2 von 3 sichtbar')).toBeVisible()

    contents = refreshTreeYaml(true)
    fireEvent.click(refreshButton)

    expect(await screen.findByText('Aktualisiert: family.yaml')).toBeVisible()
    expect(await screen.findByText('Grandparent Test')).toBeVisible()
    expect(screen.getByText('3 von 4 sichtbar')).toBeVisible()
    expect(screen.queryByText('Other Test')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Nur Ansicht' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Federungsansicht' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Übersicht' }))
    expect(screen.getByRole('heading', { name: 'Person bearbeiten' })).toBeVisible()
    expect(screen.getByLabelText('Vorname')).toHaveValue('Anchor')
    expect(screen.getByLabelText('Personensuche')).toHaveValue('Anchor')
    expect(screen.getByLabelText('Färbe nach')).toHaveValue('originPlace')
    expect(screen.getByRole('combobox', { name: 'Ortschaft' })).toHaveValue('Siblingen')
    expect(handle.getFile).toHaveBeenCalledTimes(2)
  })

  it('does not reload when the user keeps unsaved changes', async () => {
    let contents = refreshTreeYaml(false)
    const handle = {
      getFile: vi.fn(async () => new File([contents], 'family.yaml', { type: 'text/yaml' })),
    }
    vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([handle]))
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('family.yaml')
    fireEvent.click(await screen.findByText('Anchor Test'))
    fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: 'Edited' } })
    fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))
    expect(await screen.findByText('Ungespeichert')).toBeVisible()

    contents = refreshTreeYaml(true)
    fireEvent.click(screen.getByRole('button', { name: 'Aktualisieren' }))

    expect(confirm).toHaveBeenCalledWith('Ungespeicherte Änderungen verwerfen?')
    expect(handle.getFile).toHaveBeenCalledOnce()
    expect(screen.getByLabelText('Vorname')).toHaveValue('Edited')
    expect(screen.queryByText('Grandparent Test')).not.toBeInTheDocument()
  })

  it('keeps the current tree and direct-ancestor view when refreshed YAML is invalid', async () => {
    let contents = refreshTreeYaml(false)
    const handle = {
      getFile: vi.fn(async () => new File([contents], 'family.yaml', { type: 'text/yaml' })),
    }
    vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([handle]))

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('family.yaml')
    fireEvent.click(await screen.findByText('Anchor Test'))
    fireEvent.click(screen.getByRole('button', { name: 'Direkte Vorfahren' }))
    contents = 'persons: ['

    fireEvent.click(screen.getByRole('button', { name: 'Aktualisieren' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Die Datei konnte nicht aktualisiert werden')
    expect(screen.getByText('2 von 3 sichtbar')).toBeVisible()
    expect(screen.getByText('Parent Test')).toBeVisible()
    expect(screen.queryByText('Other Test')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Vorname')).toHaveValue('Anchor')
  })

  it('places person creation in the overview instead of a tool rail', () => {
    render(<App />)

    const overview = screen.getByRole('region', { name: 'Stammbaum-Arbeitsfläche' })

    expect(within(overview).getByRole('button', { name: 'Person anlegen' })).toBeInTheDocument()
    expect(screen.getByText('Übersicht')).toBeInTheDocument()
    expect(screen.queryByRole('complementary', { name: 'Arbeitsbereich' })).not.toBeInTheDocument()
  })

  it('adds a person through the inspector and displays it on the canvas', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
    fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: 'Ada' } })
    fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Lovelace' } })
    fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.getByText('1 Person')).toBeVisible()
  })

  it('places a newly created person in the center of the canvas', async () => {
    const bounds = {
      left: 0,
      top: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 600,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.classList.contains('flow-surface') || this.classList.contains('react-flow')) {
        return bounds
      }

      return {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect
    })

    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
    fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: 'Ada' } })
    fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Lovelace' } })
    fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))

    const node = (await screen.findByText('Ada Lovelace')).closest('.react-flow__node')
    await waitFor(() => expect(node).toHaveStyle({ transform: 'translate(326px,256px)' }))
  })

  it('shows gender-specific marriage handles only for people with a gender', async () => {
    render(<App />)

    const addPerson = async (firstName: string, gender?: 'woman' | 'man') => {
      fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
      fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: firstName } })
      fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Test' } })
      if (gender) {
        fireEvent.change(screen.getByLabelText('Geschlecht'), { target: { value: gender } })
      }
      fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))
      await screen.findByText(`${firstName} Test`)
    }

    await addPerson('Mann', 'man')
    await addPerson('Frau', 'woman')
    await addPerson('Unbekannt')

    const nodeFor = (label: string) => screen.getByText(`${label} Test`).closest('.person-node')

    expect(nodeFor('Mann')?.querySelector('.react-flow__handle-right')).toBeInTheDocument()
    expect(nodeFor('Frau')?.querySelector('.react-flow__handle-left')).toBeInTheDocument()
    expect(nodeFor('Unbekannt')?.querySelector('.react-flow__handle-left')).not.toBeInTheDocument()
    expect(nodeFor('Unbekannt')?.querySelector('.react-flow__handle-right')).not.toBeInTheDocument()
  })

  it('uses compact stacked names without redundant gender labels on person cards', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
    fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: 'Anna' } })
    fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Weber' } })
    fireEvent.change(screen.getByLabelText('Geschlecht'), { target: { value: 'woman' } })
    fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))

    const node = (await screen.findByText('Anna Weber')).closest('.person-node')
    const name = node?.querySelector('.person-node-name')

    expect(name).toBeInTheDocument()
    expect(name?.textContent).toBe('Anna\nWeber')
    expect(node?.querySelector('.person-node-glyph')).not.toBeInTheDocument()
    expect(node?.querySelector('.person-node-gender')).not.toBeInTheDocument()
    expect(node).toHaveClass('person-node--woman')
    expect(node?.querySelector('.react-flow__handle-left')).toBeInTheDocument()
  })

  it('colors person nodes by gender and uses a lighter variant for minors', async () => {
    render(<App />)

    const addPerson = async (
      firstName: string,
      gender?: 'woman' | 'man',
      birthYear?: string,
      deathYear?: string,
    ) => {
      fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
      fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: firstName } })
      fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Farbe' } })
      if (gender) {
        fireEvent.change(screen.getByLabelText('Geschlecht'), { target: { value: gender } })
      }
      if (birthYear) {
        fireEvent.change(screen.getByLabelText('Geburtsdatum'), { target: { value: birthYear } })
      }
      if (deathYear) {
        fireEvent.change(screen.getByLabelText('Todesdatum'), { target: { value: deathYear } })
      }
      fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))
      await screen.findByText(`${firstName} Farbe`)
    }

    await addPerson('FrauAlt', 'woman', '1900', '1970')
    await addPerson('MannAlt', 'man', '1900', '1970')
    await addPerson('FrauJung', 'woman', '1900', '1917')
    await addPerson('MannJung', 'man', '1900', '1917')
    await addPerson('Unbekannt', undefined, '1900', '1910')

    const nodeFor = (firstName: string) => screen.getByText(`${firstName} Farbe`).closest('.person-node')
    const womanAdult = nodeFor('FrauAlt')
    const manAdult = nodeFor('MannAlt')
    const womanMinor = nodeFor('FrauJung')
    const manMinor = nodeFor('MannJung')
    const unknown = nodeFor('Unbekannt')

    expect(womanAdult).toHaveClass('person-node--woman')
    expect(womanAdult).not.toHaveClass('person-node--minor')
    expect(manAdult).toHaveClass('person-node--man')
    expect(manAdult).not.toHaveClass('person-node--minor')
    expect(womanMinor).toHaveClass('person-node--woman', 'person-node--minor')
    expect(manMinor).toHaveClass('person-node--man', 'person-node--minor')
    expect(unknown).toHaveClass('person-node--unknown')
    expect(unknown).not.toHaveClass('person-node--woman', 'person-node--man', 'person-node--minor')
    expect(womanMinor?.querySelector('.react-flow__handle-left')).toBeInTheDocument()
    expect(manMinor?.querySelector('.react-flow__handle-right')).toBeInTheDocument()
  })

  it('shows imported person metadata on the node and in the inspector', async () => {
    stubYamlOpen(collapseTreeYaml)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))

    const mother = await screen.findByText('Anna Weber')
    const node = mother.closest('.person-node') as HTMLElement
    expect(within(node).getByText('Siblingen')).toBeVisible()
    expect(within(node).queryByText('Landwirtin')).not.toBeInTheDocument()

    fireEvent.click(mother)
    const inspector = within(screen.getByRole('complementary', { name: 'Detailinspektor' }))
    expect(inspector.getByText('Beruf')).toBeVisible()
    expect(inspector.getByText('Landwirtin')).toBeVisible()

    fireEvent.click(screen.getByText('Lina Weber'))
    expect(inspector.queryByText('Beruf')).not.toBeInTheDocument()
  })

  it('highlights people without exactly two parents using the whole tree', async () => {
    const persons = [
      { id: 'parent-a', firstName: 'Anna', gender: 'woman' },
      { id: 'parent-b', firstName: 'Bruno', gender: 'man' },
      { id: 'parent-c', firstName: 'Clara', gender: null },
      { id: 'one', firstName: 'Lina', gender: null },
      { id: 'two', firstName: 'Mia', gender: null, originPlace: 'Siblingen' },
      { id: 'three', firstName: 'Theo', gender: null },
    ].map((person) => ({
      ...person, lastName: 'Weber', birthYear: null, deathYear: null, position: null,
    }))
    const relationships = [
      { type: 'marriage', fromId: 'parent-a', toId: 'parent-b' },
      { type: 'parent-child', fromId: 'parent-c', toId: 'one' },
      { type: 'parent-child', fromId: 'parent-a', toId: 'two' },
      { type: 'parent-child', fromId: 'parent-a', toId: 'three' },
      { type: 'parent-child', fromId: 'parent-b', toId: 'three' },
    ].map((relationship, index) => ({
      ...relationship, id: `relationship-${index}`, status: 'explicit', sourceUrl: null,
    }))
    stubYamlOpen(JSON.stringify({ schemaVersion: 1, persons, relationships }))
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await screen.findByText('Mia Weber')

    const toggle = screen.getByRole('checkbox', { name: 'Personen ohne genau zwei Eltern hervorheben' })
    const node = (name: string) => screen.getByText(name).closest('.person-node')
    const highlighted = 'person-node--parent-count-highlight'
    expect(toggle).not.toBeChecked()
    expect(node('Anna Weber')).not.toHaveClass(highlighted)

    fireEvent.click(toggle)
    expect(node('Anna Weber')).toHaveClass(highlighted)
    expect(node('Lina Weber')).toHaveClass(highlighted)
    expect(node('Theo Weber')).not.toHaveClass(highlighted)
    expect(node('Mia Weber')).not.toHaveClass(highlighted)
    expect(screen.getByText('6 Personen')).toBeVisible()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()

    const place = screen.getByRole('combobox', { name: 'Ortschaft' })
    fireEvent.change(place, { target: { value: 'Siblingen' } })
    expect(screen.queryByText('Anna Weber')).not.toBeInTheDocument()
    expect(node('Mia Weber')).not.toHaveClass(highlighted)

    fireEvent.change(place, { target: { value: '' } })
    fireEvent.click(toggle)
    expect(node('Theo Weber')).not.toHaveClass(highlighted)
  })

  it('highlights people matching the selected person in the current color mode', async () => {
    stubYamlOpen(collapseTreeYaml)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    const theo = await screen.findByText('Theo Weber')

    const mode = screen.getByRole('combobox', { name: 'Färbe nach' })
    const node = (name: string) => screen.getByText(name).closest('.person-node')
    const matching = 'person-node--matching-category'
    const parentCount = 'person-node--parent-count-highlight'
    fireEvent.click(screen.getByRole('checkbox', { name: 'Personen ohne genau zwei Eltern hervorheben' }))
    fireEvent.change(mode, { target: { value: 'originPlace' } })
    fireEvent.click(theo)
    expect(node('Anna Weber')).toHaveClass(matching, parentCount)
    expect(node('Theo Weber')).not.toHaveClass(matching)
    expect(node('Mia Weber')).not.toHaveClass(matching)

    fireEvent.change(mode, { target: { value: 'occupation' } })
    expect(node('Mia Weber')).toHaveClass(matching)
    expect(node('Anna Weber')).not.toHaveClass(matching)
    expect(node('Anna Weber')).toHaveClass(parentCount)

    fireEvent.click(screen.getByRole('button', { name: 'Federungsansicht' }))
    await screen.findByText('Mia Weber')
    expect(node('Mia Weber')).toHaveClass(matching)
    fireEvent.click(screen.getByRole('button', { name: 'Übersicht' }))
    await screen.findByText('Mia Weber')

    fireEvent.change(mode, { target: { value: 'gender' } })
    expect(node('Mia Weber')).not.toHaveClass(matching)
    fireEvent.change(mode, { target: { value: 'occupation' } })
    expect(node('Mia Weber')).toHaveClass(matching)
    fireEvent.click(screen.getByRole('button', { name: 'Verwerfen' }))
    expect(node('Mia Weber')).not.toHaveClass(matching)

    fireEvent.click(screen.getByText('Lina Weber'))
    expect(node('Paul Weber')).not.toHaveClass(matching)
  })

  it('colors person nodes by gender, origin place and occupation in every tree view', async () => {
    stubYamlOpen(collapseTreeYaml)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await screen.findByText('Anna Weber')

    const mode = screen.getByRole('combobox', { name: 'Färbe nach' })
    const node = (name: string) => screen.getByText(name).closest<HTMLElement>('.person-node')!
    const hue = (name: string) => node(name).style.getPropertyValue('--person-hue')
    const lightness = (name: string) => parseFloat(node(name).style.getPropertyValue('--person-lightness'))
    const place = screen.getByRole('combobox', { name: 'Ortschaft' })
    expect(mode).toHaveValue('gender')
    expect(node('Anna Weber')).toHaveClass('person-node--woman')

    fireEvent.change(mode, { target: { value: 'originPlace' } })
    const siblingenHue = hue('Anna Weber')
    expect(siblingenHue).not.toBe('')
    expect(hue('Theo Weber')).toBe(siblingenHue)
    expect(hue('Hans Weber')).not.toBe(siblingenHue)
    expect(node('Lina Weber')).toHaveClass('person-node--unknown')
    const siblingenLightness = lightness('Anna Weber')
    expect(Math.abs(siblingenLightness - lightness('Hans Weber'))).toBeGreaterThan(8)
    fireEvent.change(place, { target: { value: 'Siblingen' } })
    expect(hue('Anna Weber')).toBe(siblingenHue)
    expect(lightness('Anna Weber')).toBe(siblingenLightness)
    fireEvent.change(place, { target: { value: '' } })

    fireEvent.change(mode, { target: { value: 'occupation' } })
    const bakerHue = hue('Mia Weber')
    expect(bakerHue).not.toBe('')
    expect(hue('Theo Weber')).toBe(bakerHue)
    expect(hue('Anna Weber')).not.toBe(bakerHue)
    const butcherHue = hue('Hans Weber')
    const hueDifference = Math.abs(Number(bakerHue) - Number(butcherHue))
    expect(Math.min(hueDifference, 360 - hueDifference)).toBeGreaterThan(45)
    const butcherLightness = lightness('Hans Weber')
    expect(Math.abs(lightness('Mia Weber') - butcherLightness)).toBeGreaterThan(5)
    fireEvent.change(place, { target: { value: 'Schaffhausen' } })
    expect(hue('Hans Weber')).toBe(butcherHue)
    expect(lightness('Hans Weber')).toBe(butcherLightness)
    fireEvent.change(place, { target: { value: '' } })
    expect(node('Lina Weber')).toHaveClass('person-node--unknown')
    expect(screen.getByText('6 Personen')).toBeVisible()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()

    for (const view of ['Federungsansicht', 'Eheleute unter ihren Eltern', 'Eheansicht']) {
      fireEvent.click(screen.getByRole('button', { name: view }))
      await screen.findByText('Theo Weber')
      expect(mode).toHaveValue('occupation')
      expect(hue('Theo Weber')).toBe(bakerHue)
    }

    fireEvent.change(mode, { target: { value: 'gender' } })
    expect(node('Anna Weber')).toHaveClass('person-node--woman')
    expect(hue('Anna Weber')).toBe('')
  })

  it('finds imported person metadata using case-insensitive partial searches', async () => {
    stubYamlOpen(collapseTreeYaml)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await screen.findByText('Anna Weber')

    const search = screen.getByRole('searchbox', { name: 'Personensuche' })
    const next = screen.getByRole('button', { name: 'Nächster Treffer' })
    fireEvent.change(search, { target: { value: 'HAUS' } })
    expect(screen.getByText('1 Treffer')).toBeVisible()
    fireEvent.click(next)
    expect(screen.getByLabelText('Vorname')).toHaveValue('Hans')

    fireEvent.change(search, { target: { value: 'WIRT' } })
    expect(screen.getByText('1 Treffer')).toBeVisible()
    fireEvent.click(next)
    expect(screen.getByLabelText('Vorname')).toHaveValue('Anna')
  })

  it('browses connected components with all relationship types and existing filters', async () => {
    const persons = [
      { id: 'anna', firstName: 'Anna', lastName: 'Test', gender: null },
      { id: 'robert', firstName: 'Robert', lastName: 'Test', gender: null },
      { id: 'max', firstName: 'Max', lastName: 'Test', gender: null },
      { id: 'eva', firstName: 'Eva', lastName: 'Test', gender: 'woman', originPlace: 'Siblingen' },
      { id: '1963M', firstName: 'Stefan', lastName: 'Weber', gender: 'man', originPlace: 'Schaffhausen' },
      { id: 'clara', firstName: 'Clara', lastName: 'Test', gender: null, originPlace: 'Siblingen' },
    ].map((person) => ({ ...person, birthYear: null, deathYear: null, position: null }))
    const relationships = [
      { id: 'robert-anna', type: 'parent-child', fromId: 'robert', toId: 'anna', status: 'explicit' },
      { id: 'max-robert', type: 'parent-child', fromId: 'max', toId: 'robert', status: 'inferred' },
      { id: 'eva-stefan', type: 'marriage', fromId: 'eva', toId: '1963M', status: 'inferred' },
    ].map((relationship) => ({ ...relationship, sourceUrl: null }))
    stubYamlOpen(JSON.stringify({ schemaVersion: 1, persons, relationships }))
    const write = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('showSaveFilePicker', vi.fn().mockResolvedValue({
      createWritable: async () => ({ write, close: async () => {} }),
    }))
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await screen.findByText('Stefan Weber')

    const component = screen.getByRole('combobox', { name: 'Komponente' })
    const previous = screen.getByRole('button', { name: 'Vorherige Komponente' })
    const next = screen.getByRole('button', { name: 'Nächste Komponente' })
    expect(within(component).getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Alle Komponenten',
      'Stefan Weber · 2 Personen',
      'Anna Test · 3 Personen',
      'Clara Test · 1 Person',
    ])
    expect(component).toHaveValue('')
    expect(previous).toBeDisabled()
    fireEvent.click(next)
    expect(component).toHaveValue('1963M')
    expect(screen.getByText('Eva Test')).toBeVisible()
    expect(screen.getByText('2 von 6 sichtbar')).toBeVisible()
    expect(screen.queryByText('Anna Test')).not.toBeInTheDocument()
    fireEvent.click(previous)
    expect(screen.getByText('6 Personen')).toBeVisible()

    fireEvent.change(component, { target: { value: 'anna' } })
    expect(screen.getByText('Max Test')).toBeVisible()
    expect(screen.getByText('3 von 6 sichtbar')).toBeVisible()
    fireEvent.click(next)
    expect(screen.getByText('Clara Test')).toBeVisible()
    expect(screen.getByText('1 von 6 sichtbar')).toBeVisible()
    expect(next).toBeDisabled()

    fireEvent.change(component, { target: { value: '1963M' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Ortschaft' }), { target: { value: 'Siblingen' } })
    expect(screen.getByText('Eva Test')).toBeVisible()
    expect(screen.queryByText('Stefan Weber', { selector: 'strong' })).not.toBeInTheDocument()
    expect(screen.queryByText('Clara Test', { selector: 'strong' })).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Personensuche'), { target: { value: 'stefan' } })
    expect(screen.getByText('0 Treffer')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Federungsansicht' }))
    expect(await screen.findByText('Eva Test')).toBeInTheDocument()
    expect(screen.getByText('1 von 6 sichtbar')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Exportieren' }))
    await waitFor(() => expect(write).toHaveBeenCalledOnce())
    const exportedYaml = write.mock.calls[0][0] as string
    expect(exportedYaml).toContain('id: eva')
    expect(exportedYaml).not.toContain('id: 1963M')
    expect(exportedYaml).not.toContain('id: clara')
    expect(exportedYaml).not.toContain('id: eva-stefan')
  })

  it('filters by imported origin place and combines it with existing view filters', async () => {
    stubYamlOpen(collapseTreeYaml)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await screen.findByText('Anna Weber')

    const place = screen.getByRole('combobox', { name: 'Ortschaft' })
    expect(within(place).getAllByRole('option').map((option) => option.textContent))
      .toEqual(['Alle Ortschaften', 'Schaffhausen', 'Siblingen'])

    fireEvent.change(place, { target: { value: 'Siblingen' } })
    expect(screen.getByText('2 von 6 sichtbar')).toBeVisible()
    expect(screen.getByText('Theo Weber')).toBeVisible()
    expect(screen.queryByText('Hans Weber')).not.toBeInTheDocument()
    expect(screen.queryByText('Lina Weber')).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Leafs ausblenden'))
    expect(screen.getByText('Anna Weber')).toBeVisible()
    expect(screen.queryByText('Theo Weber')).not.toBeInTheDocument()
    expect(screen.queryByText('Hans Weber')).not.toBeInTheDocument()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Personensuche' }), {
      target: { value: 'hausen' },
    })
    expect(screen.getByText('0 Treffer')).toBeVisible()

    fireEvent.change(place, { target: { value: '' } })
    expect(screen.getByText('Hans Weber')).toBeVisible()
    expect(screen.queryByText('Theo Weber')).not.toBeInTheDocument()
    expect(screen.getByText('1 Treffer')).toBeVisible()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()
  })

  it('searches visible people by birth date and cycles through matches', async () => {
    render(<App />)

    const addPerson = async (firstName: string, birthYear?: string) => {
      fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
      fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: firstName } })
      fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Test' } })
      if (birthYear) {
        fireEvent.change(screen.getByLabelText('Geburtsdatum'), { target: { value: birthYear } })
      }
      fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))
      await screen.findByText(`${firstName} Test`)
    }

    await addPerson('Später', '1920')
    await addPerson('Früher', '1900')
    await addPerson('Unbekannt')

    fireEvent.change(screen.getByLabelText('Personensuche'), { target: { value: 'test' } })
    expect(screen.getByText('3 Treffer')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Nächster Treffer' }))
    await waitFor(() => expect(screen.getByLabelText('Vorname')).toHaveValue('Früher'))

    fireEvent.click(screen.getByRole('button', { name: 'Nächster Treffer' }))
    await waitFor(() => expect(screen.getByLabelText('Vorname')).toHaveValue('Später'))

    fireEvent.click(screen.getByRole('button', { name: 'Nächster Treffer' }))
    await waitFor(() => expect(screen.getByLabelText('Vorname')).toHaveValue('Unbekannt'))

    fireEvent.click(screen.getByRole('button', { name: 'Nächster Treffer' }))
    await waitFor(() => expect(screen.getByLabelText('Vorname')).toHaveValue('Früher'))
  })

  it('shows ranked same-name duplicate pairs, including pairs without birth dates', async () => {
    stubYamlOpen(duplicatePairsYaml)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')

    const duplicatePanel = await screen.findByRole('region', { name: 'Duplikate' })
    expect(within(duplicatePanel).queryByRole('list')).not.toBeInTheDocument()
    fireEvent.click(within(duplicatePanel).getByRole('button', { name: 'Duplikate einblenden' }))
    const pairs = within(duplicatePanel).getAllByRole('listitem')

    expect(pairs).toHaveLength(3)
    expect(pairs.map((pair) => pair.textContent)).toEqual([
      expect.stringContaining('Priorität 1'),
      expect.stringContaining('Priorität 2'),
      expect.stringContaining('Priorität 4'),
    ])
    expect(within(duplicatePanel).getAllByRole('button', { name: 'Anna Weber' })).toHaveLength(2)
    expect(within(duplicatePanel).getAllByRole('button', { name: 'Clara Weber' })).toHaveLength(2)
  })

  it('keeps the duplicate panel at the bottom without an OCR panel', async () => {
    stubYamlOpen(duplicatePairsYaml)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')

    const duplicatePanel = await screen.findByRole('region', { name: 'Duplikate' })
    const canvasPanel = screen.getByRole('region', { name: 'Stammbaum-Arbeitsfläche' })
    const inspectorPanel = screen.getByRole('complementary', { name: 'Detailinspektor' })
    const workspaceGrid = canvasPanel.closest('.workspace-grid')
    fireEvent.click(within(duplicatePanel).getByRole('button', { name: 'Duplikate einblenden' }))
    expect(within(duplicatePanel).getAllByRole('listitem')).toHaveLength(3)
    expect(workspaceGrid?.lastElementChild).toBe(duplicatePanel)
    expect(canvasPanel.compareDocumentPosition(duplicatePanel) & Node.DOCUMENT_POSITION_FOLLOWING)
      .toBeTruthy()
    expect(inspectorPanel.compareDocumentPosition(duplicatePanel) & Node.DOCUMENT_POSITION_FOLLOWING)
      .toBeTruthy()
    expect(screen.queryByRole('region', { name: 'OCR-Vorschläge' })).not.toBeInTheDocument()

    fireEvent.click(within(duplicatePanel).getByRole('button', { name: 'Duplikate ausblenden' }))
    expect(within(duplicatePanel).queryByRole('list')).not.toBeInTheDocument()

    fireEvent.click(within(duplicatePanel).getByRole('button', { name: 'Duplikate einblenden' }))
    expect(within(duplicatePanel).getAllByRole('listitem')).toHaveLength(3)
  })

  it('navigates from a duplicate pair to a filtered-out person without dirtying the document', async () => {
    stubYamlOpen(duplicatePairsYaml)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')

    const annaNode = screen
      .getAllByText('Anna Weber')
      .map((element) => element.closest('.person-node'))
      .find((node): node is HTMLElement => Boolean(node))
    expect(annaNode).toBeTruthy()
    fireEvent.click(annaNode as HTMLElement)
    fireEvent.click(screen.getByLabelText('Lokale Ansicht'))
    fireEvent.change(screen.getByLabelText('Distanz'), { target: { value: '0' } })

    const duplicatePanel = screen.getByRole('region', { name: 'Duplikate' })
    fireEvent.click(within(duplicatePanel).getByRole('button', { name: 'Duplikate einblenden' }))
    fireEvent.click(within(duplicatePanel).getAllByRole('button', { name: 'Clara Weber' })[0])

    await waitFor(() => expect(screen.getByLabelText('Vorname')).toHaveValue('Clara'))
    expect(screen.getByLabelText('Lokale Ansicht')).not.toBeChecked()
    expect(screen.getByText('Geöffnet: children.yaml')).toBeVisible()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()
  })

  it('clears a selected person when the leaf filter hides it', async () => {
    const leafYaml = `schemaVersion: 1
persons:
  - id: leaf
    firstName: Leaf
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
relationships: []`
    stubYamlOpen(leafYaml, 'leaf.yaml')

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('leaf.yaml')
    fireEvent.click(await screen.findByText('Leaf Test'))
    expect(screen.getByRole('heading', { name: 'Person bearbeiten' })).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Leafs ausblenden'))

    expect(screen.queryByText('Leaf Test')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Wähle ein Objekt' })).toBeInTheDocument()
  })

  it('applies local and blood-relative filters to the selected view', async () => {
    const filterYaml = `schemaVersion: 1
persons:
  - id: first
    firstName: Erste
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: second
    firstName: Zweite
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: anchor
    firstName: Anker
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
relationships: []`
    stubYamlOpen(filterYaml, 'filter.yaml')

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('filter.yaml')
    fireEvent.click(await screen.findByText('Anker Test'))

    fireEvent.click(screen.getByLabelText('Lokale Ansicht'))
    fireEvent.change(screen.getByLabelText('Distanz'), { target: { value: '0' } })

    expect(screen.getByText('1 von 3 sichtbar')).toBeInTheDocument()
    expect(screen.getByText('Anker Test')).toBeInTheDocument()
    expect(screen.queryByText('Zweite Test')).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Lokale Ansicht'))
    fireEvent.click(screen.getByRole('button', { name: 'Nur Blutsverwandte' }))

    expect(screen.getByText('1 von 3 sichtbar')).toBeInTheDocument()
    expect(screen.getByText('Anker Test')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Person bearbeiten' })).toBeInTheDocument()
  })

  it('offers bloodline actions that apply only on explicit clicks', async () => {
    const filterYaml = `schemaVersion: 1
persons:
  - id: anchor
    firstName: Anchor
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: ancestor
    firstName: Ancestor
    lastName: Test
    gender: woman
    birthYear: null
    deathYear: null
    position: null
  - id: ancestor-partner
    firstName: Ancestor
    lastName: Partner
    gender: man
    birthYear: null
    deathYear: null
    position: null
  - id: other
    firstName: Other
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
relationships:
  - id: ancestor-anchor
    type: parent-child
    fromId: ancestor
    toId: anchor
    status: explicit
    sourceUrl: null
  - id: ancestor-marriage
    type: marriage
    fromId: ancestor
    toId: ancestor-partner
    status: explicit
    sourceUrl: null`
    stubYamlOpen(filterYaml, 'filters.yaml')

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('filters.yaml')

    const allPeople = screen.getByRole('button', { name: 'Alle Personen' })
    const bloodFilter = screen.getByRole('button', { name: 'Nur Blutsverwandte' })
    const directFilter = screen.getByRole('button', { name: 'Direkte Vorfahren' })
    const extendedFilter = screen.getByRole('button', { name: 'Erweiterte direkte Vorfahren' })
    const descendantsFilter = screen.getByRole('button', { name: 'Nachkommen' })
    const extendedDescendantsFilter = screen.getByRole('button', { name: 'Erweiterte Nachkommen' })
    const combinedFilter = screen.getByRole('button', { name: 'Direkte Vor und Nachfahren' })
    const extendedCombinedFilter = screen.getByRole('button', {
      name: 'Erweiterte direkte Vor und Nachfahren',
    })
    expect(screen.queryAllByRole('radio')).toHaveLength(0)
    expect(allPeople).toHaveAttribute('type', 'button')
    expect(bloodFilter).toHaveAttribute('type', 'button')
    expect(directFilter).toHaveAttribute('type', 'button')
    expect(extendedFilter).toHaveAttribute('type', 'button')
    expect(descendantsFilter).toHaveAttribute('type', 'button')
    expect(extendedDescendantsFilter).toHaveAttribute('type', 'button')
    expect(combinedFilter).toHaveAttribute('type', 'button')
    expect(extendedCombinedFilter).toHaveAttribute('type', 'button')
    expect(bloodFilter).not.toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(directFilter)
    expect(screen.getByText('4 Personen')).toBeVisible()

    fireEvent.click(await screen.findByText('Anchor Test'))
    fireEvent.click(directFilter)
    expect(screen.getByText('3 von 4 sichtbar')).toBeVisible()
    expect(screen.getByLabelText('Vorname')).toHaveValue('Anchor')
    expect(screen.getByText(/2 von 2 Plätzen bekannt/)).toBeVisible()
    expect(screen.getByText(/0 von 4 Plätzen bekannt/)).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Ancestor Test' }))
    expect(screen.getByLabelText('Vorname')).toHaveValue('Ancestor')
    expect(screen.getByText(/Vorfahren-Vollständigkeit/)).toBeVisible()

    fireEvent.click(await screen.findByText('Ancestor Partner'))
    expect(screen.getByText('3 von 4 sichtbar')).toBeVisible()
    expect(screen.getByLabelText('Vorname')).toHaveValue('Ancestor')

    fireEvent.click(directFilter)
    expect(screen.getByText('1 von 4 sichtbar')).toBeVisible()
    expect(screen.getByText('Ancestor Partner')).toBeVisible()

    fireEvent.click(allPeople)
    expect(screen.getByText('4 Personen')).toBeVisible()
    expect(screen.queryByText('Vorfahren-Vollständigkeit')).not.toBeInTheDocument()
  })

  it('applies descendant actions only to the person selected at click time', async () => {
    const filterYaml = `schemaVersion: 1
persons:
  - id: anchor
    firstName: Anchor
    lastName: Person
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: child
    firstName: Child
    lastName: Person
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: grandchild
    firstName: Grandchild
    lastName: Person
    gender: woman
    birthYear: null
    deathYear: null
    position: null
  - id: grandchild-partner
    firstName: Partner
    lastName: Person
    gender: man
    birthYear: null
    deathYear: null
    position: null
  - id: partner-child
    firstName: Partner
    lastName: Child
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: separate
    firstName: Separate
    lastName: Person
    gender: null
    birthYear: null
    deathYear: null
    position: null
relationships:
  - id: anchor-child
    type: parent-child
    fromId: anchor
    toId: child
    status: explicit
    sourceUrl: null
  - id: child-grandchild
    type: parent-child
    fromId: child
    toId: grandchild
    status: explicit
    sourceUrl: null
  - id: grandchild-partner-link
    type: marriage
    fromId: grandchild
    toId: grandchild-partner
    status: explicit
    sourceUrl: null
  - id: partner-child-link
    type: parent-child
    fromId: grandchild-partner
    toId: partner-child
    status: explicit
    sourceUrl: null`
    stubYamlOpen(filterYaml, 'descendants.yaml')

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('descendants.yaml')

    const descendantsFilter = screen.getByRole('button', { name: 'Nachkommen' })
    const extendedDescendantsFilter = screen.getByRole('button', { name: 'Erweiterte Nachkommen' })
    fireEvent.click(await screen.findByText('Anchor Person'))
    fireEvent.click(descendantsFilter)

    expect(screen.getByText('5 von 6 sichtbar')).toBeVisible()
    expect(screen.getByText('Child Person')).toBeVisible()
    expect(screen.getByText('Grandchild Person')).toBeVisible()
    expect(screen.getByText('Partner Person')).toBeVisible()
    expect(screen.getByText('Partner Child')).toBeVisible()

    fireEvent.click(await screen.findByText('Child Person'))
    expect(screen.getByText('5 von 6 sichtbar')).toBeVisible()
    expect(screen.getByLabelText('Vorname')).toHaveValue('Child')

    fireEvent.click(descendantsFilter)
    expect(screen.getByText('4 von 6 sichtbar')).toBeVisible()
    expect(screen.queryByText('Anchor Person')).not.toBeInTheDocument()
    expect(screen.getByText('Partner Person')).toBeVisible()

    fireEvent.click(extendedDescendantsFilter)
    expect(screen.getByText('4 von 6 sichtbar')).toBeVisible()
    expect(screen.getByText('Partner Person')).toBeVisible()
    expect(screen.getByText('Partner Child')).toBeVisible()
  })

  it('keeps a combined filter anchored until the combined button is clicked again', async () => {
    const filterYaml = `schemaVersion: 1
persons:
  - id: anchor
    firstName: Anchor
    lastName: Person
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: child
    firstName: Child
    lastName: Person
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: grandchild
    firstName: Grandchild
    lastName: Person
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: sibling
    firstName: Sibling
    lastName: Person
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: separate
    firstName: Separate
    lastName: Person
    gender: null
    birthYear: null
    deathYear: null
    position: null
relationships:
  - id: anchor-child
    type: parent-child
    fromId: anchor
    toId: child
    status: explicit
    sourceUrl: null
  - id: child-grandchild
    type: parent-child
    fromId: child
    toId: grandchild
    status: explicit
    sourceUrl: null
  - id: anchor-sibling
    type: parent-child
    fromId: anchor
    toId: sibling
    status: explicit
    sourceUrl: null`
    stubYamlOpen(filterYaml, 'combined.yaml')

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('combined.yaml')

    const combinedFilter = screen.getByRole('button', { name: 'Direkte Vor und Nachfahren' })
    fireEvent.click(await screen.findByText('Anchor Person'))
    fireEvent.click(combinedFilter)
    expect(screen.getByText('4 von 5 sichtbar')).toBeVisible()

    fireEvent.click(await screen.findByText('Child Person'))
    expect(screen.getByText('4 von 5 sichtbar')).toBeVisible()
    expect(screen.getByLabelText('Vorname')).toHaveValue('Child')

    fireEvent.click(combinedFilter)
    expect(screen.getByText('3 von 5 sichtbar')).toBeVisible()
    expect(screen.queryByText('Sibling Person')).not.toBeInTheDocument()
    expect(screen.getByText('Grandchild Person')).toBeVisible()
  })

  it('keeps a newly created person visible until the YAML is saved', async () => {
    const filterYaml = `schemaVersion: 1
persons:
  - id: anchor
    firstName: Anchor
    lastName: Test
    gender: null
    birthYear: null
    deathYear: null
    position: null
relationships: []`
    const write = vi.fn().mockResolvedValue(undefined)
    const close = vi.fn().mockResolvedValue(undefined)
    stubYamlOpen(filterYaml, 'filters.yaml')
    vi.stubGlobal('showSaveFilePicker', vi.fn().mockResolvedValue({
      createWritable: vi.fn().mockResolvedValue({ write, close }),
    }))

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('filters.yaml')

    fireEvent.click(await screen.findByText('Anchor Test'))
    fireEvent.click(screen.getByRole('button', { name: 'Nur Blutsverwandte' }))
    expect(screen.getByText('1 von 1 sichtbar')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
    fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: 'Neu' } })
    fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Person' } })
    fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))

    expect(await screen.findByText('Neu Person')).toBeVisible()
    expect(screen.getByText('2 von 2 sichtbar')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }))
    await waitFor(() => expect(write).toHaveBeenCalledOnce())
    await waitFor(() => expect(screen.queryByText('Neu Person')).not.toBeInTheDocument())
  })

  it('exports the visible projection with a suggested name without changing the workbench state', async () => {
    const filterYaml = `schemaVersion: 1
persons:
  - id: anchor
    firstName: Ernst
    lastName: Weber
    gender: null
    birthYear: null
    deathYear: null
    position: null
  - id: ancestor
    firstName: Anna
    lastName: Weber
    gender: woman
    birthYear: null
    deathYear: null
    position: null
  - id: ancestor-partner
    firstName: Hans
    lastName: Weber
    gender: man
    birthYear: null
    deathYear: null
    position: null
  - id: other-spouse
    firstName: Paul
    lastName: Weber
    gender: man
    birthYear: null
    deathYear: null
    position: null
relationships:
  - id: ancestor-anchor
    type: parent-child
    fromId: ancestor
    toId: anchor
    status: explicit
    sourceUrl: null
  - id: second-parent-anchor
    type: parent-child
    fromId: ancestor-partner
    toId: anchor
    status: explicit
    sourceUrl: null
  - id: ancestor-marriage
    type: marriage
    fromId: ancestor
    toId: ancestor-partner
    status: explicit
    sourceUrl: null
  - id: other-marriage
    type: marriage
    fromId: ancestor
    toId: other-spouse
    status: explicit
    sourceUrl: null`
    const write = vi.fn().mockResolvedValue(undefined)
    const close = vi.fn().mockResolvedValue(undefined)
    const showSaveFilePicker = vi.fn().mockResolvedValue({
      createWritable: vi.fn().mockResolvedValue({ write, close }),
    })
    stubYamlOpen(filterYaml, 'export.yaml')
    vi.stubGlobal('showSaveFilePicker', showSaveFilePicker)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('export.yaml')

    fireEvent.click(await screen.findByText('Ernst Weber'))
    fireEvent.click(screen.getByRole('button', { name: 'Direkte Vorfahren' }))
    expect(screen.getByText('3 von 4 sichtbar')).toBeVisible()
    expect(screen.queryByText('Paul Weber')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Exportieren' }))
    await waitFor(() => expect(write).toHaveBeenCalledOnce())

    const exportedYaml = write.mock.calls[0]?.[0] as string
    expect(showSaveFilePicker).toHaveBeenCalledWith({
      suggestedName: 'Direkte Vorfahren Ernst Weber.yaml',
    })
    expect(exportedYaml).toContain('id: anchor')
    expect(exportedYaml).toContain('id: ancestor-partner')
    expect(exportedYaml).toContain('id: second-parent-anchor')
    expect(exportedYaml).not.toContain('id: other-spouse')
    expect(exportedYaml).not.toContain('id: other-marriage')
    expect(screen.getByText('Geöffnet: export.yaml')).toBeVisible()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()
  })

  it('merges the selected person with another node after an irreversible confirmation', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<App />)

    const addPerson = async (birthYear: string, deathYear: string) => {
      fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
      fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: 'Anna' } })
      fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Weber' } })
      fireEvent.change(screen.getByLabelText('Geburtsdatum'), { target: { value: birthYear } })
      fireEvent.change(screen.getByLabelText('Todesdatum'), { target: { value: deathYear } })
      fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))
      await screen.findAllByText('Anna Weber')
    }

    await addPerson('1834', '')
    await addPerson('', '1901')

    fireEvent.click(screen.getByRole('button', { name: 'Mit anderer Person fusionieren' }))
    expect(screen.getByText(/zweite Person/i)).toBeVisible()

    const selectedNode = document.querySelector('.person-node--selected')
    const otherNode = [...document.querySelectorAll('.person-node')]
      .find((node) => node !== selectedNode)
    expect(selectedNode).toBeTruthy()
    expect(otherNode).toBeTruthy()
    fireEvent.click(otherNode as HTMLElement)

    expect(confirm).toHaveBeenCalledWith(expect.stringContaining('nicht rückgängig'))
    expect(screen.getByText('1 Person')).toBeVisible()
    expect(screen.getByLabelText('Geburtsdatum')).toHaveValue('1834')
    expect(screen.getByLabelText('Todesdatum')).toHaveValue('1901')
    expect(screen.getByText('Ungespeichert')).toBeVisible()
  })

  it('can choose a merge partner through search and cancel without changing the tree', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)

    render(<App />)

    const addPerson = async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
      fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: 'Anna' } })
      fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Weber' } })
      fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))
      await screen.findAllByText('Anna Weber')
    }

    await addPerson()
    await addPerson()

    fireEvent.click(screen.getByRole('button', { name: 'Mit anderer Person fusionieren' }))
    fireEvent.change(screen.getByRole('searchbox', { name: 'Personensuche' }), {
      target: { value: 'Anna' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Nächster Treffer' }))

    expect(confirm).toHaveBeenCalledWith(expect.stringContaining('nicht rückgängig'))
    expect(screen.getByText('2 Personen')).toBeVisible()
    const canvas = screen.getByRole('region', { name: 'Stammbaum-Arbeitsfläche' })
    expect(within(canvas).getAllByText('Anna Weber')).toHaveLength(2)
  })

  it('keeps both people and their saved state when a merge data conflict is rejected', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<App />)

    const addPerson = async (birthYear: string) => {
      fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
      fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: 'Anna' } })
      fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Weber' } })
      fireEvent.change(screen.getByLabelText('Geburtsdatum'), { target: { value: birthYear } })
      fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))
      await screen.findAllByText('Anna Weber')
    }

    await addPerson('1900')
    await addPerson('1901')

    fireEvent.click(screen.getByRole('button', { name: 'Mit anderer Person fusionieren' }))
    const selectedNode = document.querySelector('.person-node--selected')
    const otherNode = [...document.querySelectorAll('.person-node')]
      .find((node) => node !== selectedNode)
    fireEvent.click(otherNode as HTMLElement)

    expect(confirm).toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Personendaten widersprechen')
    expect(screen.getByText('2 Personen')).toBeVisible()
    expect(screen.getByText('Ungespeichert')).toBeVisible()
  })

  it('rejects a loaded tree that already has more than two parents', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const treeYaml = `schemaVersion: 1
persons:
  - id: parent-a
    firstName: Anna
    lastName: Weber
    gender: woman
    birthYear: null
    deathYear: null
    position: null
  - id: parent-b
    firstName: Anna
    lastName: Weber
    gender: woman
    birthYear: null
    deathYear: null
    position: null
  - id: parent-1
    firstName: Paul
    lastName: Weber
    gender: man
    birthYear: null
    deathYear: null
    position: null
  - id: parent-2
    firstName: Peter
    lastName: Weber
    gender: man
    birthYear: null
    deathYear: null
    position: null
  - id: child
    firstName: Lina
    lastName: Weber
    gender: woman
    birthYear: null
    deathYear: null
    position: null
relationships:
  - id: parent-1-child
    type: parent-child
    fromId: parent-1
    toId: child
    status: explicit
    sourceUrl: null
  - id: parent-2-child
    type: parent-child
    fromId: parent-2
    toId: child
    status: explicit
    sourceUrl: null
  - id: parent-b-child
    type: parent-child
    fromId: parent-b
    toId: child
    status: explicit
    sourceUrl: null`
    vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([{
      getFile: async () => new File([treeYaml], 'parents.yaml', { type: 'text/yaml' }),
    }]))

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('mehr als zwei Eltern'))
    expect(screen.getByText('Leer')).toBeVisible()
    expect(confirm).not.toHaveBeenCalled()
  })

  it('raises and highlights a selected relationship edge', async () => {
    stubYamlOpen(collapseTreeYaml)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')

    const marriageEdge = await edgeById('marriage')
    fireEvent.click(marriageEdge)

    await waitFor(() => expect(document.querySelector('[data-testid="rf__edge-marriage"]'))
      .toHaveClass('selected'))
    const selectedEdge = document.querySelector('[data-testid="rf__edge-marriage"]') as HTMLElement
    const selectedEdgeLayer = selectedEdge.closest('svg')
    expect(selectedEdge).toHaveClass('relationship-edge--selected')
    expect(selectedEdgeLayer).not.toBeNull()
    expect(selectedEdgeLayer).toHaveStyle({ zIndex: '1000' })
    expect(selectedEdge.querySelector('.react-flow__edge-path')).toHaveStyle({
      stroke: '#a84d39',
      strokeWidth: '4',
    })
  })

  it('removes a selected person with all connections after confirmation', async () => {
    stubYamlOpen(collapseTreeYaml)
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')

    await waitFor(() => expect(screen.getByText('Anna Weber')).toBeVisible())
    fireEvent.click(await screen.findByText('Anna Weber'))
    fireEvent.click(screen.getByRole('button', { name: 'Person entfernen' }))

    expect(confirm).toHaveBeenCalledWith('Person wirklich entfernen?')
    await waitFor(() => expect(screen.queryByText('Anna Weber')).not.toBeInTheDocument())
    expect(screen.getByText('5 Personen')).toBeVisible()
    expect(screen.queryByTestId('rf__edge-marriage')).not.toBeInTheDocument()
    expect(screen.queryByTestId('rf__edge-mother-child-a')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Wähle ein Objekt' })).toBeVisible()
    expect(screen.getByText('Ungespeichert')).toBeVisible()
  })

  it('keeps a selected person and its connections when deletion is cancelled', async () => {
    stubYamlOpen(collapseTreeYaml)
    vi.spyOn(window, 'confirm').mockReturnValue(false)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')

    await waitFor(() => expect(screen.getByText('Anna Weber')).toBeVisible())
    fireEvent.click(await screen.findByText('Anna Weber'))
    fireEvent.click(screen.getByRole('button', { name: 'Person entfernen' }))

    expect(screen.getByText('Anna Weber')).toBeVisible()
    expect(screen.getByTestId('rf__edge-marriage')).toBeInTheDocument()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()
  })

  it('opens a selected child group inspector and reselects its marriage after expanding', async () => {
    const treeYaml = `schemaVersion: 1
persons:
  - id: mother
    firstName: Anna
    lastName: Weber
    gender: woman
    birthYear: 1900
    deathYear: null
    position: null
  - id: father
    firstName: Hans
    lastName: Weber
    gender: man
    birthYear: 1898
    deathYear: null
    position: null
  - id: child-a
    firstName: Lina
    lastName: Weber
    gender: null
    birthYear: 1920
    deathYear: null
    position: null
  - id: child-b
    firstName: Mia
    lastName: Weber
    gender: null
    birthYear: 1922
    deathYear: null
    position: null
relationships:
  - id: marriage
    type: marriage
    fromId: mother
    toId: father
    status: explicit
    sourceUrl: null
  - id: mother-child-a
    type: parent-child
    fromId: mother
    toId: child-a
    status: explicit
    sourceUrl: null
  - id: father-child-a
    type: parent-child
    fromId: father
    toId: child-a
    status: explicit
    sourceUrl: null
  - id: mother-child-b
    type: parent-child
    fromId: mother
    toId: child-b
    status: explicit
    sourceUrl: null
  - id: father-child-b
    type: parent-child
    fromId: father
    toId: child-b
    status: explicit
    sourceUrl: null`
    vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([{
      getFile: async () => new File([treeYaml], 'children.yaml', { type: 'text/yaml' }),
    }]))

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')

    await waitFor(() =>
      expect(document.querySelector('[data-testid="rf__edge-marriage"]')).toBeInTheDocument(),
    )
    const marriageEdge = document.querySelector('[data-testid="rf__edge-marriage"]')
    expect(marriageEdge).not.toBeNull()
    fireEvent.click(marriageEdge as HTMLElement)

    fireEvent.click(screen.getByRole('button', { name: '2 gemeinsame Kinder einklappen' }))
    expect(screen.getByText('2 Kinder', { selector: 'strong' })).toBeVisible()

    fireEvent.click(await screen.findByText('2 Kinder', { selector: 'strong' }))
    expect(screen.getByText('Kindergruppe', { selector: 'p' })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Kinder auffächern' }))
    expect(screen.getByRole('heading', { name: 'Beziehung bearbeiten' })).toBeVisible()
  })

  it('keeps child collapse visual and persistence state separate while preserving external edge identities', async () => {
    stubYamlOpen(collapseTreeYaml)
    const write = vi.fn().mockResolvedValue(undefined)
    const close = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('showSaveFilePicker', vi.fn().mockResolvedValue({
      createWritable: vi.fn().mockResolvedValue({ write, close }),
    }))

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')
    fireEvent.click(await edgeById('marriage'))
    fireEvent.click(screen.getByRole('button', { name: '2 gemeinsame Kinder einklappen' }))

    await waitFor(() => expect(childGroupNode()).toBeInTheDocument())
    expect(screen.queryByText('Lina Weber')).not.toBeInTheDocument()
    expect(screen.queryByText('Mia Weber')).not.toBeInTheDocument()
    expect(screen.getByText('6 Personen')).toBeVisible()
    expect(screen.getByText('Geöffnet: children.yaml')).toBeVisible()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()
    expect([...document.querySelectorAll('.react-flow__edge[data-id]')].map((edge) => edge.getAttribute('data-id')))
      .toEqual([
        'marriage',
        'mother-child-a',
        'father-child-a',
        'mother-child-b',
        'father-child-b',
        'child-a-marriage',
        'child-b-marriage',
        'child-a-grandchild',
        'inferred-spouse-grandchild',
      ])

    fireEvent.click(await edgeById('child-a-marriage'))
    expect(screen.getByText('Lina Weber', { selector: 'strong' })).toBeVisible()
    fireEvent.click(await edgeById('child-b-marriage'))
    expect(screen.getByText('Mia Weber', { selector: 'strong' })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Speichern' }))
    await waitFor(() => expect(write).toHaveBeenCalledOnce())
    const savedYaml = write.mock.calls[0]?.[0] as string
    expect(savedYaml).toContain('id: child-a')
    expect(savedYaml).toContain('id: child-b-marriage')
    expect(savedYaml).not.toContain('children-group:marriage')
  })

  it('discards child groups when a new document or a person change replaces the view', async () => {
    stubYamlOpen(collapseTreeYaml)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')
    fireEvent.click(await edgeById('marriage'))
    fireEvent.click(screen.getByRole('button', { name: '2 gemeinsame Kinder einklappen' }))
    await waitFor(() => expect(childGroupNode()).toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: 'Neu' }))
    expect(screen.getByText('Leer')).toBeVisible()
    expect(childGroupNode()).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')
    fireEvent.click(await edgeById('marriage'))
    fireEvent.click(screen.getByRole('button', { name: '2 gemeinsame Kinder einklappen' }))
    await waitFor(() => expect(childGroupNode()).toBeInTheDocument())

    fireEvent.click(await screen.findByText('Anna Weber'))
    fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))

    await waitFor(() => expect(screen.getByText('Lina Weber')).toBeVisible())
    expect(childGroupNode()).not.toBeInTheDocument()
    expect(screen.getByText('Ungespeichert')).toBeVisible()
  })

  it('temporarily expands groups for filters and expands a matching child from search', async () => {
    stubYamlOpen(collapseTreeYaml)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')
    fireEvent.click(await edgeById('marriage'))
    fireEvent.click(screen.getByRole('button', { name: '2 gemeinsame Kinder einklappen' }))
    await waitFor(() => expect(childGroupNode()).toBeInTheDocument())

    fireEvent.click(screen.getByLabelText('Leafs ausblenden'))
    expect(childGroupNode()).not.toBeInTheDocument()
    expect(screen.getByText('Lina Weber')).toBeVisible()
    expect(screen.queryByText('Mia Weber')).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Leafs ausblenden'))
    await waitFor(() => expect(childGroupNode()).toBeInTheDocument())
    expect(screen.queryByText('Lina Weber')).not.toBeInTheDocument()
    expect(screen.queryByText('Mia Weber')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Personensuche'), { target: { value: 'Lina' } })
    expect(screen.getByText('1 Treffer')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Nächster Treffer' }))

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Person bearbeiten' })).toBeVisible())
    expect(screen.getByText('Lina Weber')).toBeVisible()
    expect(childGroupNode()).not.toBeInTheDocument()
    expect(screen.getByText('Geöffnet: children.yaml')).toBeVisible()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()
  })

  it('shows the filtered graph in a read-only force view', async () => {
    stubYamlOpen(collapseTreeYaml)

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
    await loadedCanvas('children.yaml')

    fireEvent.click(screen.getByRole('button', { name: 'Federungsansicht' }))

    expect(screen.getByText('Federungsansicht', { selector: 'p' })).toBeVisible()
    expect(screen.getByText('Anna Weber')).toBeInTheDocument()
    expect(screen.getByText('Theo Weber')).toBeInTheDocument()
    expect(screen.getByText('Diese Ansicht ist schreibgeschützt.')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Person anlegen' })).toBeDisabled()
    expect(screen.queryByRole('heading', { name: 'Person bearbeiten' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Leafs ausblenden'))

    expect(screen.queryByText('Theo Weber')).not.toBeInTheDocument()
    expect(screen.getByText('Geöffnet: children.yaml')).toBeVisible()
    expect(screen.queryByText('Ungespeichert')).not.toBeInTheDocument()
  })
})


const addTestPerson = (firstName: string) => {
  fireEvent.click(screen.getByRole('button', { name: 'Person anlegen' }))
  fireEvent.change(screen.getByLabelText('Vorname'), { target: { value: firstName } })
  fireEvent.change(screen.getByLabelText('Nachname'), { target: { value: 'Revision' } })
  fireEvent.click(screen.getByRole('button', { name: 'Person speichern' }))
}

it('keeps edits made during a delayed save dirty', async () => {
  let finish!: () => void
  const close = new Promise<void>((resolve) => { finish = resolve })
  const write = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('showSaveFilePicker', vi.fn().mockResolvedValue({ createWritable: async () => ({ write, close: () => close }) }))
  render(<App />)
  addTestPerson('First')
  fireEvent.click(screen.getByRole('button', { name: 'Speichern' }))
  await waitFor(() => expect(write).toHaveBeenCalledOnce())
  addTestPerson('Second')
  await act(async () => finish())
  expect(screen.getByText('Ungespeichert')).toBeVisible()
  expect(write.mock.calls[0]?.[0]).toContain('First')
  expect(write.mock.calls[0]?.[0]).not.toContain('Second')
})

it('ignores a save completion after creating a new document', async () => {
  let finish!: () => void
  const closed = new Promise<void>((resolve) => { finish = resolve })
  const write = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('showSaveFilePicker', vi.fn().mockResolvedValue({ createWritable: async () => ({ write, close: () => closed }) }))
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  render(<App />)
  addTestPerson('Old')
  fireEvent.click(screen.getByRole('button', { name: 'Speichern' }))
  await waitFor(() => expect(write).toHaveBeenCalledOnce())
  fireEvent.click(screen.getByRole('button', { name: 'Neu' }))
  await act(async () => finish())
  expect(screen.getByText('Nicht gespeichert')).toBeVisible()
  expect(screen.getByText('Leer')).toBeVisible()
})

it('asks again before replacing edits made during a delayed open', async () => {
  let finish!: (file: File) => void
  const file = new Promise<File>((resolve) => { finish = resolve })
  vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([{ getFile: () => file }]))
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
  addTestPerson('Keep')
  await act(async () => finish(new File([duplicatePairsYaml], 'old.yaml')))
  expect(confirm).toHaveBeenCalledWith('Zwischenzeitlich geänderte Daten verwerfen?')
  expect(screen.getByText('1 Person')).toBeVisible()
  expect(screen.getByText('Ungespeichert')).toBeVisible()
})

it('ignores a delayed open after creating a new document', async () => {
  let finish!: (file: File) => void
  const file = new Promise<File>((resolve) => { finish = resolve })
  vi.stubGlobal('showOpenFilePicker', vi.fn().mockResolvedValue([{ getFile: () => file }]))
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Öffnen' }))
  fireEvent.click(screen.getByRole('button', { name: 'Neu' }))
  await act(async () => finish(new File([duplicatePairsYaml], 'old.yaml')))
  expect(screen.getByText('Leer')).toBeVisible()
  expect(screen.getByText('Nicht gespeichert')).toBeVisible()
})
