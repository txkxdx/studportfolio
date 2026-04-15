import { useState } from 'react';
import axios from 'axios';

const MAX_SKILLS = 10;

export default function SkillsManager({ skills, onUpdate }) {
  const [newSkill, setNewSkill] = useState('');
  const [error, setError] = useState('');

  const addSkill = async (e) => {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;

    if (skills.length >= MAX_SKILLS) {
      setError(`Достигнут лимит в ${MAX_SKILLS} навыков`);
      return;
    }

    // Проверка на дубликат (опционально)
    const isDuplicate = skills.some(s => {
      const name = s.Name || s.name || s.skill_name;
      return name && name.toLowerCase() === trimmed.toLowerCase();
    });
    if (isDuplicate) {
      setError('Такой навык уже добавлен');
      return;
    }

    setError('');
    try {
      await axios.post('/api/skills', { skill_name: trimmed });
      setNewSkill('');
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка добавления навыка');
    }
  };

  const removeSkill = async (id) => {
    await axios.delete(`/api/skills/${id}`);
    onUpdate();
    setError(''); // сбрасываем ошибку при удалении
  };

  const remaining = MAX_SKILLS - skills.length;

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200/40 shadow-xs p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Мои навыки</h3>
      <div className="flex flex-wrap gap-2 mb-4">
        {skills.map(skill => {
          const skillId = skill.ID || skill.id;
          const skillName = skill.Name || skill.name || skill.skill_name || 'Без названия';
          return (
            <span key={skillId} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              {skillName}
              <button onClick={() => removeSkill(skillId)} className="text-red-600 hover:text-red-800 ml-1">&times;</button>
            </span>
          );
        })}
      </div>
      {error && (
        <div className="mb-3 text-sm text-red-600">{error}</div>
      )}
      <form onSubmit={addSkill} className="flex gap-2">
        <input
          type="text"
          value={newSkill}
          onChange={e => setNewSkill(e.target.value)}
          placeholder={skills.length >= MAX_SKILLS ? 'Лимит навыков исчерпан' : 'Новый навык'}
          disabled={skills.length >= MAX_SKILLS}
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2 bg-white focus:ring-2 focus:ring-red-300 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-400"
        />
        <button
          type="submit"
          disabled={skills.length >= MAX_SKILLS}
          className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Добавить
        </button>
      </form>
      {remaining > 0 && remaining <= 3 && (
        <p className="mt-2 text-xs text-gray-500">
          Осталось {remaining} {remaining === 1 ? 'слот' : remaining >= 2 && remaining <= 4 ? 'слота' : 'слотов'}
        </p>
      )}
    </div>
  );
}