import React, { useState } from 'react';
import { Mail, Phone, MapPin, FileText, X, File, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import './ContactsPage.css';
import {createProposal} from '../../DataApi.js';

export default function ContactsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    file: null,
    privacy_agreement: false,
  });
  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, type, value, checked, files } = e.target;
    if (type === 'file') {
      const file = files[0];
      setFormData((prev) => ({ ...prev, [name]: file }));
    } else if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const removeFile = () => {
    setFormData((prev) => ({ ...prev, file: null }));
  };
  
  const normalizedData = {
    ...formData,
    name: formData.name.trim()
      ? formData.name.trim().charAt(0).toUpperCase() + formData.name.trim().slice(1).toLowerCase()
      : '',
    email: formData.email.trim(),
    subject: (formData.subject || '').trim(),
    message: (formData.message || '').trim(),
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Обязательно для заполнения';
    } else if (formData.name.length > 50) {
      newErrors.name = 'Максимум 50 символов';
    }

    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!formData.email) {
      newErrors.email = 'Обязательно для заполнения';
    } else if (formData.email.length < 5) {
      newErrors.email = 'Минимум 5 символов';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Некорректный email';
    }

    if (formData.subject && formData.subject.length > 100) {
      newErrors.subject = 'Максимум 100 символов';
    }
    if (formData.message && formData.message.length > 200) {
      newErrors.message = 'Максимум 200 символов';
    }

    // Файл
    if (formData.file) {
      const allowedTypes = [
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
        'image/webp',
      ];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!allowedTypes.includes(formData.file.type)) {
        newErrors.file = 'Разрешены только .doc, .docx, .jpg, .png, .webp';
      } else if (formData.file.size > maxSize) {
        newErrors.file = 'Файл не должен превышать 5 МБ';
      }
    }

    // Согласие
    if (!formData.privacy_agreement) {
      newErrors.privacy_agreement = 'Необходимо согласие на обработку данных';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setFormData(normalizedData);
  if (validate()) {
    try {
      // Подготавливаем данные без Blob-файла (оставляем только файл для API-логики)
      const dataToSave = {
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
        file: formData.file,  
        privacy_agreement: formData.privacy_agreement,
      };
      await createProposal(dataToSave);

      alert('Форма успешно отправлена!');
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        file: null,
        privacy_agreement: false,
      });
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      alert('Не удалось сохранить форму. Попробуйте позже.');
    }
  }
};


  // Функция для отображения превью
  const renderFilePreview = () => {
    if (!formData.file) return null;

    const file = formData.file;
    const isImage = file.type.startsWith('image/');

    return (
      <div className="contact-file-preview">
        {isImage ? (
          <img src={URL.createObjectURL(file)} alt="Preview" />
        ) : (
          <div className="contact-file-placeholder">
            <File size={24} />
          </div>
        )}
        <button
          type="button"
          onClick={removeFile}
          className="contact-remove-file"
          aria-label="Удалить файл"
        >
          x
        </button>
        <div className="contact-file-name">{file.name}</div>
      </div>
    );
  };

  return (
    <div className="contacts-page">
      <section className="hero">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="hero-title"
          >
            Контакты
          </motion.h1>
          <p className="hero-text">
            Готовы сотрудничать, задать вопрос или предложить идею? Мы на связи!
          </p>
        </div>
      </section>

      <section className="contact-info">
        <div className="container">
          <div className="info-grid">
            <div className="info-card">
              <div>
                <Mail className="info-icon" />
                <h3>Общие вопросы</h3>
              </div>
              <a href="mailto:info@mygames.ru">info@mygames.ru</a>
            </div>
            <div className="info-card">
              <div>
                <FileText className="info-icon" />
                <h3>Для партнеров</h3>
              </div>
              <a href="mailto:partners@mygames.ru">partners@mygames.ru</a>
            </div>
            <div className="info-card">
              <div>
                <Phone className="info-icon" />
                <h3>Для прессы</h3>
              </div>
              <a href="mailto:press@mygames.ru">press@mygames.ru</a>
            </div>
            <div className="info-card">
              <div>
                <MapPin className="info-icon" />
                <h3>Офисы</h3>
              </div>
              <p>
                Санкт-Петербург, Литейный пр., 5
                <br />
                Москва, Берсеневская наб., 6
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-form-section">
        <div className="container">
          <h2 className="section-title">Напишите нам</h2>
          <p className="form-intro">
            Заполните форму, и мы ответим в течение 2 рабочих дней.
          </p>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Имя *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
                {errors.email && <span className="error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-group">
              <label>Тема обращения</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
              />
              {errors.subject && <span className="error">{errors.subject}</span>}
            </div>

            <div className="form-group">
              <label>Сообщение</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                rows="5"
              ></textarea>
              <span className="char-counter">
                {formData.message.length} / 200
              </span>
              {errors.message && <span className="error">{errors.message}</span>}
            </div>

            <div className="form-group file-upload">
              <label >Прикрепить файл (.doc, .docx, .jpg, .png, до 5 МБ)
                <input
                className='file-ipnut'
                type="file"
                name="file"
                accept=".doc,.docx,.jpg,.jpeg,.png,.webp"
                onChange={handleInputChange}
              />
              </label>
              
              {errors.file && <span className="error">{errors.file}</span>}
              <span className="file-hint">Макс. размер: 5 МБ</span>

              {renderFilePreview()}
            </div>

            <div className="form-group contacts-checkbox-group">
              <div className='confirm-div'>
                <input
                  type="checkbox"
                  id="consent"
                  name="privacy_agreement"
                  checked={formData.privacy_agreement}
                  onChange={handleInputChange}
                  />
                <label htmlFor="consent" className='contacts-consent'>
                Согласен на обработку персональных данных *
                </label>
              </div>
              {errors.privacy_agreement && (
                <span className="error" style={{ display: 'block', marginTop: '0.5rem' }}>
                  {errors.privacy_agreement}
                </span>
              )}
            </div>

            <button type="submit" className="be btn btn-primary contacts-button">
              Отправить
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}