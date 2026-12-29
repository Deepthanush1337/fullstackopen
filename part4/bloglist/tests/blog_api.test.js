const mongoose = require('mongoose')
const supertest = require('supertest')
const { MongoMemoryServer } = require('mongodb-memory-server')

let mongod
let api
let Blog
let User

const initialBlogs = [
  { title: 'React patterns', author: 'Michael Chan', url: 'https://reactpatterns.com/', likes: 7 },
  { title: 'Type wars', author: 'Robert C. Martin', url: 'https://blog.cleancoder.com/typewars', likes: 2 },
]

let token

const login = async (username, password) => {
  const response = await api.post('/api/login').send({ username, password })
  return response.body.token
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create()
  process.env.NODE_ENV = 'test'
  process.env.TEST_MONGODB_URI = mongod.getUri()
  process.env.SECRET = 'secret for the tests'

  const app = require('../app')
  Blog = require('../models/blog')
  User = require('../models/user')

  await mongoose.connection.asPromise()
  api = supertest(app)
}, 60000)

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  await api.post('/api/users').send({ username: 'root', name: 'Superuser', password: 'sekret' })
  await api.post('/api/users').send({ username: 'other', name: 'Other user', password: 'sekret' })

  token = await login('root', 'sekret')

  for (const blog of initialBlogs) {
    await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(blog)
  }
})

afterAll(async () => {
  await mongoose.connection.close()
  await mongod.stop()
})

describe('getting blogs', () => {
  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    expect(response.body).toHaveLength(initialBlogs.length)
  })

  test('the unique identifier is named id', async () => {
    const response = await api.get('/api/blogs')
    expect(response.body[0].id).toBeDefined()
    expect(response.body[0]._id).toBeUndefined()
  })

  test('a blog has the user who created it', async () => {
    const response = await api.get('/api/blogs')
    expect(response.body[0].user.username).toBe('root')
  })
})

describe('adding a blog', () => {
  test('a valid blog can be added', async () => {
    const newBlog = {
      title: 'Canonical string reduction',
      author: 'Edsger W. Dijkstra',
      url: 'https://cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
      likes: 12,
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const response = await api.get('/api/blogs')
    expect(response.body).toHaveLength(initialBlogs.length + 1)

    const titles = response.body.map((blog) => blog.title)
    expect(titles).toContain('Canonical string reduction')
  })

  test('likes default to zero when the field is missing', async () => {
    const newBlog = {
      title: 'No likes yet',
      author: 'Someone',
      url: 'https://example.com/no-likes',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    expect(response.body.likes).toBe(0)
  })

  test('a blog without a title is not added', async () => {
    const newBlog = { author: 'Someone', url: 'https://example.com/no-title' }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)

    const response = await api.get('/api/blogs')
    expect(response.body).toHaveLength(initialBlogs.length)
  })

  test('a blog without an url is not added', async () => {
    const newBlog = { title: 'No url', author: 'Someone' }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)
  })

  test('adding a blog fails without a token', async () => {
    const newBlog = { title: 'No token', author: 'Someone', url: 'https://example.com' }

    await api.post('/api/blogs').send(newBlog).expect(401)

    const response = await api.get('/api/blogs')
    expect(response.body).toHaveLength(initialBlogs.length)
  })
})

describe('deleting a blog', () => {
  test('a blog can be deleted by the user who created it', async () => {
    const blogs = await api.get('/api/blogs')
    const blogToDelete = blogs.body[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const after = await api.get('/api/blogs')
    expect(after.body).toHaveLength(initialBlogs.length - 1)
  })

  test('a blog cannot be deleted by another user', async () => {
    const blogs = await api.get('/api/blogs')
    const blogToDelete = blogs.body[0]
    const otherToken = await login('other', 'sekret')

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(401)

    const after = await api.get('/api/blogs')
    expect(after.body).toHaveLength(initialBlogs.length)
  })
})

describe('updating a blog', () => {
  test('the likes of a blog can be updated', async () => {
    const blogs = await api.get('/api/blogs')
    const blogToUpdate = blogs.body[0]

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ ...blogToUpdate, likes: 100 })
      .expect(200)

    expect(response.body.likes).toBe(100)
  })
})
