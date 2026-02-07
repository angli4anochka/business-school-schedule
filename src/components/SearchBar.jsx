import { useState } from 'react'
import './SearchBar.css'

const SearchBar = ({ onSearch = () => {} }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('all')

  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchTerm(value)
    onSearch({ searchTerm: value, eventType: selectedType })
  }



  const clearSearch = () => {
    setSearchTerm('')
    setSelectedType('all')
    onSearch({ searchTerm: '', eventType: 'all' })
  }

  return (
    <div className="search-bar">
      <div className="search-container">
        <div className="search-input-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Поиск по названию, спикеру или месту..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
      </div>
    </div>
  )
}

export default SearchBar
