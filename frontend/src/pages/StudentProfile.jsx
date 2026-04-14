import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Award, User, Calendar, ExternalLink, ChevronLeft, Users } from 'lucide-react';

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

      <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-gray-200/40 shadow-xs overflow-hidden">
        <div className="p-8">
          <div className="flex flex-col md:flex-row items-start gap-8">
            <img
              src={avatarURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&size=128&background=random`}
              alt={fullName}
              className="w-32 h-32 rounded-2xl object-cover ring-4 ring-red-100/70 shadow-sm"
            />
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{fullName}</h1>
              {groupName && (
                <p className="text-gray-600 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  {groupName}
                </p>
              )}
            </div>
          </div>

          {skills.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Навыки</h2>
              <div className="flex flex-wrap gap-2">
                {skills.map(skill => {
                  const skillId = skill.ID || skill.id;
                  const skillName = skill.Name || skill.name;
                  return (
                    <span
                      key={skillId}
                      className="bg-red-50 text-red-700 px-4 py-2 rounded-full text-sm font-medium"
                    >
                      {skillName}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {achievements.length > 0 && (
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-gray-200/40 shadow-xs p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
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
                <div key={achId} className="border border-gray-200/60 rounded-xl p-5 hover:shadow-sm transition-shadow bg-white/90">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2">{title}</h3>
                  {description && <p className="text-gray-600 text-sm mb-3">{description}</p>}
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                    <Calendar className="h-4 w-4" />
                    {issuedDate ? new Date(issuedDate).toLocaleDateString('ru-RU') : 'Дата не указана'}
                  </div>
                  {filePath && (
                    <a
                      href={`http://localhost:8080${filePath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Посмотреть сертификат
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {testimonials.length > 0 && (
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-gray-200/40 shadow-xs p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Характеристики</h2>
          <div className="space-y-4">
            {testimonials.map(t => {
              const tId = t.ID || t.id;
              const content = t.Content || t.content;
              const createdAt = t.CreatedAt || t.created_at;
              return (
                <div key={tId} className="bg-red-50/70 rounded-xl p-5">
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