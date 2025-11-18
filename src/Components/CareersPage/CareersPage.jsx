import React, { useState, useEffect } from 'react';
import { Users, Code, Megaphone, Settings, ChevronDown, MapPin, Calendar, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';
import './careersPage.css';

// ✅ Импорт API
import {
  getVacancies,
  getDepartments,
  createApplication
} from '../../DataApi.js'; // ← путь: ../ если CareersPage.jsx в src/pages/

export default function CareersPage() {
  const [vacancies, setVacancies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [activeFilter, setActiveFilter] = useState("Все");
  const [selectedVacancy, setSelectedVacancy] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // ✅ Загрузка данных
  useEffect(() => {
    const loadData = async () => {
      try {
        const [vacs, deps] = await Promise.all([
          getVacancies(),
          getDepartments()
        ]);
        
        // Формируем список фильтров: "Все" + названия отделов
        const filterNames = ['Все', ...deps.map(d => d.name)];
        setDepartments(deps); // все отделы для поиска по ID
        setVacancies(vacs);
        setActiveFilter('Все'); // сброс фильтра при загрузке
      } catch (err) {
        console.error('Ошибка загрузки вакансий:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // ✅ Фильтрация
  const filteredVacancies = activeFilter === "Все" 
    ? vacancies 
    : vacancies.filter(v => {
        const dept = departments.find(d => d.id === v.department_id);
        return dept?.name === activeFilter;
      });

  // ✅ Модалка и overflow
  useEffect(() => {
    if (isFormOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFormOpen]);

  const openVacancy = (vacancy) => {
    setSelectedVacancy(vacancy);
    setIsFormOpen(true);
  };

  // ✅ Управление формой
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    resume: null,
    privacy_agreement: false
  });

  const handleInputChange = (e) => {
    const { name, type, value, checked, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value
    }));
  };

  const handleTextareaChange = (e) => {
    const value = e.target.value.slice(0, 200);
    setFormData(prev => ({ ...prev, message: value }));
  };

  // ✅ Отправка отклика
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.privacy_agreement) {
      alert('Необходимо согласие на обработку персональных данных');
      return;
    }

    if (!selectedVacancy || !selectedVacancy.id) {
      alert('Ошибка: вакансия не выбрана');
      return;
    }

    if (!formData.resume) {
      alert('Прикрепите резюме (PDF/DOC/DOCX)');
      return;
    }

    if (formData.resume.size > 5 * 1024 * 1024) {
      alert('Файл резюме не должен превышать 5 МБ');
      return;
    }

    try {
      // Mock-загрузка: генерируем путь, как в DataApi
      const uploadFileMock = async (file) => {
        const cleanName = file.name
          .toLowerCase()
          .replace(/\s+/g, '_')
          .replace(/[^\w.-]/g, '');
        return `files/resumes/${Date.now()}_${cleanName}`;
      };

      const resumePath = await uploadFileMock(formData.resume);

      const applicationData = {
        vacancy_id: selectedVacancy.id,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.replace(/\D/g, ''),
        message: formData.message.trim(),
        resume: resumePath,
        privacy_agreement: true
      };

      await createApplication(applicationData);

      alert('✅ Отклик успешно отправлен!\nМы свяжемся с вами в ближайшее время.');
      setIsFormOpen(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
        resume: null,
        privacy_agreement: false
      });

    } catch (err) {
      console.error(err);
      alert('❌ Ошибка отправки. Попробуйте позже.');
    }
  };

  if (loading) {
    return (
      <div className="careers-page">
        <div className="loading">Загрузка вакансий...</div>
      </div>
    );
  }

  return (
    <div className="careers-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="hero-title"
          >
            Карьера в MyGames
          </motion.h1>
          <p className="hero-text">
            Мы верим, что великие игры рождаются в командах, где каждый чувствует себя частью чего-то большего. 
            Здесь ценят смелость, поддерживают эксперименты и дают пространство для роста.
          </p>
          <div className="benefits-grid">
            <div className="benefit-card">
              <Briefcase className="benefit-icon" />
              <h3>Гибкость</h3>
              <p>Удалёнка, гибрид или офис — выбирайте то, что работает для вас.</p>
            </div>
            <div className="benefit-card">
              <Calendar className="benefit-icon" />
              <h3>Рост</h3>
              <p>Бюджет на курсы, конференции и менторство от senior-специалистов.</p>
            </div>
            <div className="benefit-card">
              <MapPin className="benefit-icon" />
              <h3>Комфорт</h3>
              <p>Современные офисы в СПб и Мск, ДМС, компенсация спорта.</p>
            </div>
          </div>
        </div>
      </section>

      {/* List of Vacancies */}
      <section className="vacancies-section">
        <div className="container">
          <div className="filters">
            {['Все', ...departments.map(d => d.name)].map(dept => (
              <button
                key={dept}
                className={`filter-btn ${activeFilter === dept ? 'active' : ''}`}
                onClick={() => setActiveFilter(dept)}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="vacancies-grid">
            {filteredVacancies.length > 0 ? (
              filteredVacancies.map((vacancy, i) => (
                <motion.div
                  key={vacancy.id}
                  className="vacancy-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <div className='vacancy-top'>
                    <div className="vacancy-header">
                      <h3 className="vacancy-title">{vacancy.name}</h3>
                      <span className="vacancy-dept">
                        {departments.find(d => d.id === vacancy.department_id)?.name || '—'}
                      </span>
                    </div>
                    <p className="vacancy-desc">
                      {vacancy.responsibilities?.[0] || 'Обязанности уточняются'}
                    </p>
                  </div>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => openVacancy(vacancy)}
                  >
                    Подробнее
                  </button>
                </motion.div>
              ))
            ) : (
              <p className="no-vacancies">В данный момент открытых вакансий нет.</p>
            )}
          </div>
        </div>
      </section>

      {/* Vacancy Modal + Form */}
      {isFormOpen && selectedVacancy && (
        <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIsFormOpen(false)}>
              ✕
            </button>
            <h2 className="modal-title">{selectedVacancy.name}</h2>
            <div className="modal-info">
              <div className="info-block">
                <h3>Обязанности</h3>
                <ul>
                  {selectedVacancy.responsibilities?.map((item, i) => (
                    <li key={i}>• {item}</li>
                  )) || <li>Не указаны</li>}
                </ul>
              </div>
              <div className="info-block">
                <h3>Требования</h3>
                <ul>
                  {selectedVacancy.requirements?.map((item, i) => (
                    <li key={i}>• {item}</li>
                  )) || <li>Не указаны</li>}
                </ul>
              </div>
              <div className="info-block">
                <h3>Условия</h3>
                <ul>
                  {selectedVacancy.conditions?.map((item, i) => (
                    <li key={i}>• {item}</li>
                  )) || <li>Не указаны</li>}
                </ul>
              </div>
            </div>

            {/* Форма отклика */}
            <form className="application-form" onSubmit={handleSubmit}>
              <h3>Откликнуться</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Имя *</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required 
                    minLength="3"
                    pattern=".{3,}"
                    title="Минимум 3 символа"
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required 
                    minLength="5"
                    pattern="^[^@\s]+@[^@\s]+\.[^@\s]+$"
                    title="Корректный email, минимум 5 символов"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Телефон</label>
                <input 
                  type="tel" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+7 (___) ___-__-__"
                  pattern="[\+]?[78][\s\(]?[\d]{3}[\s\)]?[\d]{3}[\s\-]?[\d]{2}[\s\-]?[\d]{2}"
                />
              </div>

              <div className="form-group form-group-m">
                <label>Сопроводительное письмо</label>
                <textarea 
                  name="message"
                  value={formData.message}
                  onChange={handleTextareaChange}
                  maxLength="200"
                  placeholder="Расскажите, почему хотите работать у нас (до 200 символов)"
                ></textarea>
                <span className="char-counter">{formData.message.length} / 200</span>
              </div>

              <div className="form-group file-upload">
                <label>Резюме (PDF, DOC, DOCX) *</label>
                <input 
                  type="file" 
                  name="resume"
                  accept=".pdf,.doc,.docx"
                  onChange={handleInputChange}
                  required
                />
                <span className="file-hint">Макс. размер: 5 МБ</span>
              </div>

              <div className="form-group checkbox-group">
                <input 
                  type="checkbox" 
                  id="consent" 
                  name="privacy_agreement"
                  checked={formData.privacy_agreement}
                  onChange={handleInputChange}
                  required
                />
                <label htmlFor="consent">
                  Согласен на обработку персональных данных *
                </label>
              </div>

              <button type="submit" className="btn btn-primary">
                Отправить отклик
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}