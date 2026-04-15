import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import AchievementUpload from '../components/AchievementUpload';
import SkillsManager from '../components/SkillsManager';
import { Camera, Loader2, GraduationCap } from 'lucide-react';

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

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ full_name: '', group_name: '' });
  const [loading, setLoading] = useState(true);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/api/profile');
      const data = res.data;
      const normalized = {
        ...data,
        AvatarURL: data.AvatarURL || data.avatar_url,
        FullName: data.FullName || data.full_name,
        GroupName: data.GroupName || data.group_name,
        Skills: data.Skills || data.skills || [],
        Achievements: data.Achievements || data.achievements || []
      };
      setProfile(normalized);
      setForm({ full_name: normalized.FullName, group_name: normalized.GroupName || '' });
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      if (err.response?.status === 401) {
        logout();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put('/api/profile', form);
      setEditMode(false);
      fetchProfile();
    } catch (err) {
      alert('Ошибка обновления профиля');
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Файл слишком большой. Максимальный размер 5 МБ.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите изображение.');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    setAvatarUploading(true);
    try {
      const res = await axios.post('/api/profile/avatar', formData);
      setProfile(prev => ({ ...prev, AvatarURL: res.data.avatar_url }));
    } catch (err) {
      console.error('Ошибка загрузки аватара:', err);
      alert(err.response?.data?.error || 'Не удалось загрузить аватар');
    } finally {
      setAvatarUploading(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-gray-500">Загрузка...</div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Личный кабинет</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Карточка профиля */}
        <div className="md:col-span-1">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200/40 shadow-xs p-6">
            <div className="flex flex-col items-center">
              <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                {profile.AvatarURL ? (
                  <img
                    src={profile.AvatarURL}
                    alt={profile.FullName}
                    className="w-32 h-32 rounded-full object-cover ring-4 ring-red-100/70 group-hover:ring-red-200 transition-all"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-red-100 flex items-center justify-center ring-4 ring-red-100/70 group-hover:ring-red-200 transition-all">
                    <GraduationCap className="h-16 w-16 text-red-600" />
                  </div>
                )}
                <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  {avatarUploading ? (
                    <Loader2 className="h-8 w-8 text-white animate-spin" />
                  ) : (
                    <Camera className="h-8 w-8 text-white" />
                  )}
                </div>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                accept="image/jpeg,image/png,image/gif"
                className="hidden"
              />
              
              {!editMode ? (
                <>
                  <h2 className="text-xl font-semibold mt-4 text-gray-900">{profile.FullName}</h2>
                  <p className="text-gray-500">{profile.GroupName || 'Группа не указана'}</p>
                  <button
                    onClick={() => setEditMode(true)}
                    className="mt-4 text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Редактировать
                  </button>
                </>
              ) : (
                <form onSubmit={handleUpdate} className="w-full mt-4 space-y-3">
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({...form, full_name: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2 bg-white focus:ring-2 focus:ring-red-300 focus:border-transparent"
                    placeholder="Полное имя"
                  />
                  <input
                    type="text"
                    value={form.group_name}
                    onChange={(e) => setForm({...form, group_name: e.target.value})}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2 bg-white focus:ring-2 focus:ring-red-300 focus:border-transparent"
                    placeholder="Группа"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="px-3 py-1 text-gray-600 hover:text-gray-800"
                    >
                      Отмена
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      Сохранить
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Правая колонка */}
        <div className="md:col-span-2 space-y-6">
          <SkillsManager skills={profile.Skills || []} onUpdate={fetchProfile} />
          <AchievementUpload onUpload={fetchProfile} />
          
          {profile.Achievements?.length > 0 && (
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200/40 shadow-xs p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Мои достижения</h3>
              <div className="space-y-3">
                {profile.Achievements.map(ach => {
                  const achId = ach.ID || ach.id;
                  const title = ach.Title || ach.title || 'Без названия';
                  const issuedDate = ach.IssuedDate || ach.issued_date;
                  return (
                    <div key={achId} className="flex items-center justify-between gap-4 border-b border-gray-200/60 pb-3 last:border-0">
                      <div className="flex-1 min-w-0 text-left">
                        <p className="font-medium text-gray-900 truncate">{title}</p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {formatDate(issuedDate)}
                        </p>
                      </div>
                      <button
                        onClick={async () => {
                          if (window.confirm('Удалить достижение?')) {
                            await axios.delete(`/api/achievements/${achId}`);
                            fetchProfile();
                          }
                        }}
                        className="text-red-500 hover:text-red-700 text-sm font-medium flex-shrink-0"
                      >
                        Удалить
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}