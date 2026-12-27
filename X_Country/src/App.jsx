import { useEffect, useState } from 'react'
import './App.css'

const COUNTRIES_API = 'https://xcountries-backend.labs.crio.do/all'

function App() {
  const [countries, setCountries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchCountries() {
      try {
        const response = await fetch(COUNTRIES_API, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()
        setCountries(data)
      } catch (fetchError) {
        if (controller.signal.aborted) {
          return
        }

        console.error('Error fetching data: ', fetchError)
        setError(
          `Error fetching data: ${fetchError instanceof Error ? fetchError.message : String(fetchError)}`,
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchCountries()

    return () => controller.abort()
  }, [])

  if (loading) {
    return (
      <main className="country-app">
        <p className="status-message" role="status">
          Loading countries...
        </p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="country-app">
        <p className="status-message error-message" role="alert">
          {error}
        </p>
      </main>
    )
  }

  return (
    <main className="country-app">
      <ul className="country-grid" aria-label="Countries and flags">
        {countries.map(({ flag, name }, index) => (
          <li className="country-card" key={`${name}-${index}`}>
            <img className="country-flag" src={flag} alt={`${name} flag`} />
            <p className="country-name">{name}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
