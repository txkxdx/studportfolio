import { useState } from 'react';
import axios from 'axios';

export default function AchievementUpload({ onUpload }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [issuedDate, setIssuedDate] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert('Выберите файл');
    setUploading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    // Отправляем дату в формате YYYY-MM-DD (как ожидает бэкенд)
    formData.append('issued_date', issuedDate);
    formData.append('file', file);
    try {
      await axios.post('/api/achievements', formData);
      setTitle('');
      setDescription('');
      setIssuedDate('');
      setFile(null);
      onUpload();
    } catch (err) {
      alert('Ошибка загрузки');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200/40 shadow-xs p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Добавить достижение</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Название"
          value={title}
          onChange={e => setTitle(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-2 bg-white focus:ring-2 focus:ring-red-300 focus:border-transparent"
          required
        />
        <input
          type="text"
          placeholder="Описание (необязательно)"
          value={description}
          onChange={e => setDescription(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-2 bg-white focus:ring-2 focus:ring-red-300 focus:border-transparent"
        />
        <input
          type="date"
          value={issuedDate}
          onChange={e => setIssuedDate(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-4 py-2 bg-white focus:ring-2 focus:ring-red-300 focus:border-transparent"
          required
        />
        <input
          type="file"
          onChange={e => setFile(e.target.files[0])}
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
          accept=".jpg,.jpeg,.png,.pdf"
          required
        />
        <button
          type="submit"
          disabled={uploading}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          {uploading ? 'Загрузка...' : 'Загрузить'}
        </button>
      </form>
    </div>
  );
}