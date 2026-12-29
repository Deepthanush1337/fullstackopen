const mongoose = require('mongoose')
const supertest = require('supertest')
const { MongoMemoryServer } = require('mongodb-memory-server')

let mongod
let api
let User

beforeAll(async () => {
  mongod = await MongoMemoryServer.create()
  process.env.NODE_ENV = 'test'
  process.env.TEST_MONGODB_URI = mongod.getUri()
  process.env.SECRET = 'secret for the tests'

  const app = require('../app')
  User = require('../models/user')

  await mongoose.connection.asPromise()
  api = supertest(app)
}, 60000)

beforeEach(async () => {
  await User.deleteMany({})
})

afterAll(async () => {
  await mongoose.connection.close()
  await mongod.stop()
})

test('a valid user can be created', async () => {
  const response = await api
    .post('/api/users')
    .send({ username: 'mluukkai', name: 'Matti Luukkainen', password: 'salainen' })
    .expect(201)

  expect(response.body.username).toBe('mluukkai')
  expect(response.body.passwordHash).toBeUndefined()
})

test('a user without a password is not created', async () => {
  await api.post('/api/users').send({ username: 'nopassword' }).expect(400)
})

test('a user with a short password is not created', async () => {
  await api.post('/api/users').send({ username: 'short', password: 'ab' }).expect(400)
})

test('a user with a short username is not created', async () => {
  await api.post('/api/users').send({ username: 'ab', password: 'salainen' }).expect(400)
})

test('a username must be unique', async () => {
  await api.post('/api/users').send({ username: 'mluukkai', password: 'salainen' }).expect(201)
  await api.post('/api/users').send({ username: 'mluukkai', password: 'toinen' }).expect(400)
})

test('login fails with a wrong password', async () => {
  await api.post('/api/users').send({ username: 'mluukkai', password: 'salainen' }).expect(201)
  await api.post('/api/login').send({ username: 'mluukkai', password: 'wrong' }).expect(401)
})
