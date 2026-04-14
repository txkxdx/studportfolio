import { useState } from 'react';
import axios from 'axios';

export default function SkillsManager({ skills, onUpdate }) {
  const [newSkill, setNewSkill] = useState('');

  const addSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    await axios.post('/api/skills', { skill_name: newSkill });
    setNewSkill('');
    onUpdate();
  };

  const removeSkill = async (id) => {
    await axios.delete(`/api/skills/${id}`);
    onUpdate();
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200/40 shadow-xs p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Мои навыки</h3>
      <div className="flex flex-wrap gap-2 mb-4">
        {skills.map(skill => (
          <span key={skill.ID} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
            {skill.Name}
            <button onClick={() => removeSkill(skill.ID)} className="text-red-600 hover:text-red-800 ml-1">&times;</button>
          </span>
        ))}
      </div>
      <form onSubmit={addSkill} className="flex gap-2">
        <input
          type="text"
          value={newSkill}
          onChange={e => setNewSkill(e.target.value)}
          placeholder="Новый навык"
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2 bg-white focus:ring-2 focus:ring-red-300 focus:border-transparent"
        />
        <button type="submit" className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
          Добавить
        </button>
      </form>
    </div>
  );
}