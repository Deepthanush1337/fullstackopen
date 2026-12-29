# Phonebook backend

Express + MongoDB backend for the phonebook, part 3 of Full Stack Open.

```bash
npm install
MONGODB_URI="mongodb+srv://..." npm run dev
```

Routes:

- `GET /api/persons` all people
- `GET /api/persons/:id` one person
- `POST /api/persons` create, `name` unique and at least 3 characters, `number` like `040-123456`
- `PUT /api/persons/:id` update a person's number
- `DELETE /api/persons/:id` delete a person
- `GET /info` how many people are stored and the time

Exercises 3.10, 3.11, 3.12 and 3.21 (deploying the app and the database, and the
full stack build in production) are not done here, the app has only been run locally.
