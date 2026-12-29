import { useEffect, useState } from 'react'

import Country from './components/Country'
import countryService from './services/countries'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')

  useEffect(() => {
    countryService.getAll().then(setCountries)
  }, [])

  const matches = countries.filter((country) =>
    country.name.common.toLowerCase().includes(query.toLowerCase())
  )

  const show = (name) => setQuery(name)

  return (
    <div>
      <div>
        find countries <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {query === '' ? null : matches.length > 10 ? (
        <p>Too many matches, specify another filter</p>
      ) : matches.length === 1 ? (
        <Country country={matches[0]} />
      ) : (
        <ul>
          {matches.map((country) => (
            <li key={country.name.common}>
              {country.name.common} <button onClick={() => show(country.name.common)}>show</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default App
