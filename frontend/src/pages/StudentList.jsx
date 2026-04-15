// StudentList.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, X, Award, GraduationCap, Users } from 'lucide-react';
import SkillAutocomplete from '../components/SkillAutocomplete';

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ group: '', search: '', skill: '' });
  const [groups, setGroups] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, [filters]);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.group) params.append('group', filters.group);
      if (filters.search) params.append('search', filters.search);
      if (filters.skill) params.append('skill', filters.skill);
      
      const res = await axios.get(`/api/students?${params.toString()}`);
      
      const studentData = res.data?.data || [];
      setStudents(studentData);
      
      const uniqueGroups = [...new Set(studentData.map(s => s.GroupName || s.group_name).filter(Boolean))];
      setGroups(uniqueGroups);
    } catch (err) {
      console.error('Ошибка загрузки студентов:', err);
      setError(err.response?.data?.error || 'Не удалось загрузить список студентов');
      setStudents([]);
      setGroups([]);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => setFilters({ group: '', search: '', skill: '' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <GraduationCap className="h-9 w-9 text-red-600" />
            Студенты
          </h1>
          <p className="text-gray-500 mt-1">
            {students.length} {students.length === 1 ? 'студент' : students.length >= 2 && students.length <= 4 ? 'студента' : 'студентов'}
          </p>
        </div>
        
        {(filters.group || filters.search || filters.skill) && (
          <button
            onClick={clearFilters}
            className="sm:hidden inline-flex items-center gap-2 text-sm text-red-600 hover:text-red-800"
          >
            <X className="h-4 w-4" />
            Сбросить фильтры
          </button>
        )}
      </div>

      {/* Панель фильтров */}
      <div className="bg-white/95 backdrop-blur-sm p-5 rounded-2xl shadow-xs border border-gray-200/40 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-sm font-medium text-gray-600 mb-1.5">
            <Filter className="inline h-4 w-4 mr-1.5 text-gray-400" />
            Группа
          </label>
          <select
            value={filters.group}
            onChange={(e) => setFilters({...filters, group: e.target.value})}
            className="w-full pl-4 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-transparent transition-all text-gray-700"
          >
            <option value="">Все группы</option>
            {groups.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-600 mb-1.5">
            <Filter className="inline h-4 w-4 mr-1.5 text-gray-400" />
            Навык
          </label>
          <SkillAutocomplete
            value={filters.skill}
            onChange={(skill) => setFilters({...filters, skill})}
            onClear={() => setFilters({...filters, skill: ''})}
          />
        </div>

        <div className="flex-[2] min-w-[240px]">
          <label className="block text-sm font-medium text-gray-600 mb-1.5">
            <Search className="inline h-4 w-4 mr-1.5 text-gray-400" />
            Поиск по имени
          </label>
          <div className="relative">
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
              placeholder="Иван Иванов"
              className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-transparent transition-all"
            />
            {filters.search && (
              <button
                onClick={() => setFilters({...filters, search: ''})}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {(filters.group || filters.search || filters.skill) && (
          <button
            onClick={clearFilters}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded-xl transition-colors"
          >
            <X className="h-4 w-4" />
            Сбросить
          </button>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white/90 rounded-2xl p-6 border border-gray-200/40 animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-full bg-gray-200"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                <div className="h-6 bg-gray-200 rounded-full w-20"></div>
              </div>
              <div className="mt-4 h-3 bg-gray-200 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="bg-red-50/90 backdrop-blur-sm border border-red-200 rounded-2xl p-6 text-center">
          <p className="text-red-700 font-medium">{error}</p>
          <button
            onClick={fetchStudents}
            className="mt-3 text-sm text-red-600 hover:text-red-800 underline"
          >
            Попробовать снова
          </button>
        </div>
      )}

      {!loading && !error && students.length === 0 && (
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200/40 p-12 text-center">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-700">Студенты не найдены</h3>
          <p className="text-gray-500 mt-1">Попробуйте изменить параметры поиска</p>
        </div>
      )}

      {!loading && !error && students.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map(student => {
            const studentId = student.ID || student.id;
            const studentName = student.FullName || student.full_name || 'Без имени';
            const studentGroup = student.GroupName || student.group_name;
            const avatarURL = student.AvatarURL || student.avatar_url;
            const skills = student.Skills || student.skills || [];
            const achievements = student.Achievements || student.achievements || [];

            return (
              <Link
                to={`/students/${studentId}`}
                key={studentId}
                className="group flex flex-col h-full bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200/40 hover:border-red-200 hover:shadow-md transition-all duration-200 overflow-hidden text-left"
              >
                <div className="p-6 flex-1">
                  <div className="flex items-start space-x-4">
                    {avatarURL ? (
                      <img
                        src={avatarURL}
                        alt={studentName}
                        className="w-16 h-16 rounded-full object-cover ring-2 ring-white shadow-sm group-hover:ring-red-200 transition-all"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center ring-2 ring-white shadow-sm group-hover:ring-red-200 transition-all">
                        <GraduationCap className="h-8 w-8 text-red-600" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h2 className="text-lg font-semibold text-gray-900 group-hover:text-red-700 transition-colors truncate">
                        {studentName}
                      </h2>
                      <p className="text-gray-500 text-sm flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{studentGroup || 'Группа не указана'}</span>
                      </p>
                    </div>
                  </div>

                  {/* Блок навыков с фиксированной высотой */}
                  <div className="mt-5 min-h-[48px]">
                    {skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {skills.slice(0, 4).map(skill => {
                          const skillId = skill.ID || skill.id;
                          const skillName = skill.Name || skill.name || skill.skill_name || '?';
                          return (
                            <span
                              key={skillId}
                              className="bg-red-50/80 text-red-700 px-2.5 py-1 rounded-full text-xs font-medium"
                            >
                              {skillName}
                            </span>
                          );
                        })}
                        {skills.length > 4 && (
                          <span className="text-gray-400 text-xs py-1">+{skills.length - 4}</span>
                        )}
                      </div>
                    ) : (
                      <div className="h-6" />
                    )}
                  </div>

                  {/* Достижения */}
                  <div className="mt-4 flex items-center text-sm text-gray-500">
                    <Award className="h-4 w-4 mr-1.5 text-amber-500 flex-shrink-0" />
                    <span>
                      {achievements.length || 0}{' '}
                      {achievements.length === 1
                        ? 'достижение'
                        : achievements.length >= 2 && achievements.length <= 4
                        ? 'достижения'
                        : 'достижений'}
                    </span>
                  </div>
                </div>

                {/* Красная полоска внизу */}
                <div className="h-1 w-full bg-gradient-to-r from-red-400 to-red-600 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left mt-auto"></div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}