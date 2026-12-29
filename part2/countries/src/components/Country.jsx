import { useEffect, useState } from 'react'

import weatherService from '../services/weather'

const Country = ({ country }) => {
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    if (!country.capital) {
      return
    }

    weatherService
      .getByCity(country.capital[0])
      .then(setWeather)
      .catch(() => setWeather(null))
  }, [country])

  const languages = Object.values(country.languages ?? {})

  return (
    <div>
      <h1>{country.name.common}</h1>
      <p>capital {country.capital?.join(', ')}</p>
      <p>area {country.area}</p>
      <h3>languages</h3>
      <ul>
        {languages.map((language) => (
          <li key={language}>{language}</li>
        ))}
      </ul>
      <img src={country.flags.png} alt={`flag of ${country.name.common}`} width="150" />
      {weather && (
        <div>
          <h3>weather in {weather.name}</h3>
          <p>temperature {(weather.main.temp - 273.15).toFixed(1)} Celsius</p>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <p>wind {weather.wind.speed} m/s</p>
        </div>
      )}
    </div>
  )
}

export default Country
