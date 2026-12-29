const express = require('express')
const morgan = require('morgan')

const Person = require('./models/person')
const errorHandler = require('./middleware/errorHandler')

const app = express()

morgan.token('body', (request) => {
  if (request.method !== 'POST') {
    return ''
  }

  return JSON.stringify(request.body)
})

app.use(express.json())
app.use(express.static('dist'))
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

app.get('/info', (request, response, next) => {
  Person.countDocuments({})
    .then((count) => {
      response.send(`
        <p>Phonebook has info for ${count} people</p>
        <p>${new Date()}</p>
      `)
    })
    .catch(next)
})

app.get('/api/persons', (request, response, next) => {
  Person.find({})
    .then((persons) => response.json(persons))
    .catch(next)
})

app.get('/api/persons/:id', (request, response, next) => {
  Person.findById(request.params.id)
    .then((person) => {
      if (person) {
        response.json(person)
      } else {
        response.status(404).end()
      }
    })
    .catch(next)
})

app.delete('/api/persons/:id', (request, response, next) => {
  Person.findByIdAndDelete(request.params.id)
    .then(() => response.status(204).end())
    .catch(next)
})

app.post('/api/persons', (request, response, next) => {
  const { name, number } = request.body

  if (!name || !number) {
    return response.status(400).json({ error: 'name or number missing' })
  }

  Person.findOne({ name }).then((existing) => {
    if (existing) {
      return response.status(400).json({ error: 'name must be unique' })
    }

    const person = new Person({ name, number })

    person
      .save()
      .then((saved) => response.status(201).json(saved))
      .catch(next)
  })
})

app.put('/api/persons/:id', (request, response, next) => {
  const { name, number } = request.body

  Person.findByIdAndUpdate(
    request.params.id,
    { name, number },
    { new: true, runValidators: true, context: 'query' }
  )
    .then((updated) => {
      if (updated) {
        response.json(updated)
      } else {
        response.status(404).end()
      }
    })
    .catch(next)
})

app.use(errorHandler)

module.exports = app
