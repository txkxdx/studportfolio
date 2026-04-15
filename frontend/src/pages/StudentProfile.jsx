import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Award, User, Calendar, ExternalLink, ChevronLeft, Users, GraduationCap, Sparkles } from 'lucide-react';

// Функция безопасного форматирования даты
const formatDate = (dateInput) => {
  if (!dateInput) return 'Дата не указана';
  try {
    const date = new Date(dateInput);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('ru-RU');
    }
    const parts = dateInput.split('.');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      let year = parseInt(parts[2], 10);
      if (year < 100) year += 2000;
      const repairedDate = new Date(year, month, day);
      if (!isNaN(repairedDate.getTime())) {
        return repairedDate.toLocaleDateString('ru-RU');
      }
    }
    return 'Дата не указана';
  } catch (e) {
    return 'Дата не указана';
  }
};

export default function StudentProfile() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id || id === 'undefined') {
      setError('Некорректный идентификатор студента');
      setLoading(false);
      return;
    }

    axios.get(`/api/students/${id}`)
      .then(res => {
        setStudent(res.data);
        setError(null);
      })
      .catch(err => {
        console.error('Ошибка загрузки профиля:', err);
        setError(err.response?.data?.error || 'Студент не найден');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-red-200 border-t-red-600"></div>
          <p className="mt-4 text-gray-500">Загрузка профиля...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200/40 p-8 text-center max-w-md">
          <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
            <User className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Студент не найден</h2>
          <p className="text-gray-600 mb-6">
            {error === 'Студент не найден' 
              ? 'Возможно, студент был удалён или вы перешли по неверной ссылке.'
              : error}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Вернуться к списку
          </Link>
        </div>
      </div>
    );
  }

  if (!student) return null;

  const fullName = student.FullName || student.full_name || 'Без имени';
  const groupName = student.GroupName || student.group_name;
  const avatarURL = student.AvatarURL || student.avatar_url;
  const skills = student.Skills || student.skills || [];
  const achievements = student.Achievements || student.achievements || [];
  const testimonials = student.Testimonials || student.testimonials || [];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Вернуться к списку студентов
      </Link>

      {/* Профиль */}
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-gray-200/40 shadow-sm overflow-hidden">
        <div className="p-8">
          <div className="flex flex-col md:flex-row items-start gap-8">
            {avatarURL ? (
              <img
                src={avatarURL}
                alt={fullName}
                className="w-32 h-32 rounded-2xl object-cover ring-4 ring-red-100/70 shadow-sm"
              />
            ) : (
              <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center ring-4 ring-red-100/70 shadow-sm">
                <GraduationCap className="h-16 w-16 text-red-600" />
              </div>
            )}
            <div className="flex-1 text-left">
              <h1 className="text-3xl font-bold text-gray-900 mb-1">{fullName}</h1>
              {groupName ? (
                <p className="text-gray-600 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  {groupName}
                </p>
              ) : (
                <p className="text-gray-400 text-sm">Группа не указана</p>
              )}
            </div>
          </div>

          {skills.length > 0 && (
            <>
              <div className="mt-8 border-t border-gray-200/60 pt-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 text-left flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-red-500" />
                  Навыки
                </h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map(skill => {
                    const skillId = skill.ID || skill.id;
                    const skillName = skill.Name || skill.name;
                    return (
                      <span
                        key={skillId}
                        className="bg-gradient-to-r from-red-50 to-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-medium shadow-sm hover:shadow transition-all"
                      >
                        {skillName}
                      </span>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Достижения */}
      {achievements.length > 0 && (
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-gray-200/40 shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2 text-left">
            <Award className="h-6 w-6 text-amber-500" />
            Достижения и сертификаты
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {achievements.map(ach => {
              const achId = ach.ID || ach.id;
              const title = ach.Title || ach.title;
              const description = ach.Description || ach.description;
              const filePath = ach.FilePath || ach.file_path;
              const issuedDate = ach.IssuedDate || ach.issued_date;

              return (
                <div key={achId} className="border border-gray-200/60 rounded-xl p-5 hover:shadow-md transition-all bg-white/90 flex flex-col h-full">
                  <div className="flex-1 text-left">
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{title}</h3>
                    {description && <p className="text-gray-600 text-sm mb-3">{description}</p>}
                  </div>
                  <div className="mt-auto pt-3 text-left">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <Calendar className="h-4 w-4 flex-shrink-0" />
                      <span>{formatDate(issuedDate)}</span>
                    </div>
                    {filePath && (
                      <a
                        href={`http://localhost:8080${filePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 text-sm font-medium transition-colors"
                      >
                        Посмотреть сертификат
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Характеристики */}
      {testimonials.length > 0 && (
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-gray-200/40 shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-left">Характеристики</h2>
          <div className="space-y-4">
            {testimonials.map(t => {
              const tId = t.ID || t.id;
              const content = t.Content || t.content;
              const createdAt = t.CreatedAt || t.created_at;
              return (
                <div key={tId} className="bg-gradient-to-r from-red-50/80 to-transparent rounded-xl p-5 text-left border-l-4 border-red-400">
                  <p className="text-gray-800 italic">"{content}"</p>
                  <p className="text-sm text-gray-500 mt-2 text-right">
                    {createdAt ? new Date(createdAt).toLocaleDateString('ru-RU') : ''}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}