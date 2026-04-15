import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, X } from 'lucide-react';

export default function SkillAutocomplete({ value, onChange, onClear }) {
  const [skills, setSkills] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [inputValue, setInputValue] = useState(value || '');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  // Загружаем все навыки один раз
  useEffect(() => {
    axios.get('/api/skills').then(res => setSkills(res.data));
  }, []);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    if (val.trim() === '') {
      onChange('');
      setFiltered([]);
    } else {
      const filteredSkills = skills.filter(s => 
        s.toLowerCase().includes(val.toLowerCase())
      );
      setFiltered(filteredSkills);
    }
    setIsOpen(true);
  };

  const handleSelect = (skill) => {
    setInputValue(skill);
    onChange(skill);
    setIsOpen(false);
  };

  const handleClear = () => {
    setInputValue('');
    onChange('');
    onClear?.();
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder="Начните вводить навык..."
          className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-transparent"
        />
        {inputValue && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {isOpen && filtered.length > 0 && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
          {filtered.map(skill => (
            <div
              key={skill}
              onClick={() => handleSelect(skill)}
              className="px-4 py-2 hover:bg-red-50 cursor-pointer text-sm text-gray-700"
            >
              {skill}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}