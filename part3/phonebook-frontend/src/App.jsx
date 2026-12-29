import { useEffect, useState } from 'react'

import Filter from './components/Filter'
import Notification from './components/Notification'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState(null)
  const [messageType, setMessageType] = useState('success')

  useEffect(() => {
    personService.getAll().then(setPersons)
  }, [])

  const notify = (text, type = 'success') => {
    setMessage(text)
    setMessageType(type)
    setTimeout(() => setMessage(null), 4000)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existing = persons.find((person) => person.name === newName)

    if (existing) {
      const question = `${newName} is already added to phonebook, replace the old number with a new one?`

      if (window.confirm(question)) {
        personService
          .update(existing.id, { ...existing, number: newNumber })
          .then((updated) => {
            setPersons(persons.map((p) => (p.id === updated.id ? updated : p)))
            setNewName('')
            setNewNumber('')
            notify(`Updated the number of ${updated.name}`)
          })
          .catch(() => {
            setPersons(persons.filter((p) => p.id !== existing.id))
            notify(`Information of ${existing.name} has already been removed from the server`, 'error')
          })
      }

      return
    }

    const person = { name: newName, number: newNumber }

    personService.create(person).then((created) => {
      setPersons(persons.concat(created))
      setNewName('')
      setNewNumber('')
      notify(`Added ${created.name}`)
    })
  }

  const deletePerson = (person) => {
    if (!window.confirm(`Delete ${person.name}?`)) {
      return
    }

    personService.remove(person.id).then(() => {
      setPersons(persons.filter((p) => p.id !== person.id))
      notify(`Deleted ${person.name}`)
    })
  }

  const shown = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={message} type={messageType} />
      <Filter value={filter} onChange={(e) => setFilter(e.target.value)} />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        newNumber={newNumber}
        onNameChange={(e) => setNewName(e.target.value)}
        onNumberChange={(e) => setNewNumber(e.target.value)}
      />
      <h3>Numbers</h3>
      <Persons persons={shown} onDelete={deletePerson} />
    </div>
  )
}

export default App
