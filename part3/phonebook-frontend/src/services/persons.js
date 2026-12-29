import axios from 'axios'

const baseUrl = import.meta.env.VITE_API_URL || '/api/persons'

const getAll = () => axios.get(baseUrl).then((response) => response.data)

const create = (person) => axios.post(baseUrl, person).then((response) => response.data)

const remove = (id) => axios.delete(`${baseUrl}/${id}`)

const update = (id, person) =>
  axios.put(`${baseUrl}/${id}`, person).then((response) => response.data)

export default { getAll, create, remove, update }
