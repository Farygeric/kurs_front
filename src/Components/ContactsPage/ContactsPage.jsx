import React, { useState } from 'react';
import { Mail, Phone, MapPin, FileText, X, File, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import './ContactsPage.css';
import { createProposal } from '../../api/proposals.js';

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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, type, value, checked, files } = e.target;
    
    if (type === 'file') {
      const file = files[0];
      setFormData(prev => ({ ...prev, file: file || null }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const removeFile = () => {
    setFormData(prev => ({ ...prev, file: null }));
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

    if (formData.file) {
      const allowedExtensions = ['pdf', 'doc', 'docx', 'zip', 'rar'];
      const fileExtension = formData.file.name.split('.').pop().toLowerCase();
      const maxSize = 20 * 1024 * 1024;

      if (!allowedExtensions.includes(fileExtension)) {
        newErrors.file = 'Разрешены только .pdf, .doc, .docx, .zip, .rar';
      } else if (formData.file.size > maxSize) {
        newErrors.file = 'Файл не должен превышать 20 МБ';
      }
    }

    if (!formData.privacy_agreement) {
      newErrors.privacy_agreement = 'Необходимо согласие на обработку данных';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const formDataToSend = new FormData();
      
      formDataToSend.append('name', formData.name.trim());
      formDataToSend.append('email', formData.email.trim());
      formDataToSend.append('subject', formData.subject.trim() || '');
      formDataToSend.append('message', formData.message.trim() || '');
      
      formDataToSend.append('privacy_agreement', formData.privacy_agreement ? '1' : '0');
      
      if (formData.file) {
        formDataToSend.append('attachment', formData.file);
      }

      await createProposal(formDataToSend); 

      alert('✔ Форма успешно отправлена!\nМы ответим вам в течение 2 рабочих дней.');
      
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        file: null,
        privacy_agreement: false,
      });
      setErrors({});
      
    } catch (err) {
      console.error('Ошибка отправки:', err);
      
      let errorMsg = '❌ Не удалось отправить форму. Попробуйте позже.';
      if (err.message.includes('422')) {
        errorMsg = '❌ Пожалуйста, проверьте правильность заполнения полей.';
      } else if (err.message.includes('413')) {
        errorMsg = '❌ Файл слишком большой. Максимальный размер - 20 МБ.';
      }
      
      alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <div className="file-type">{file.name.split('.').pop().toUpperCase()}</div>
          </div>
        )}
        <button
          type="button"
          onClick={removeFile}
          className="contact-remove-file"
          aria-label="Удалить файл"
        >
          <X size={16} />
        </button>
        <div className="contact-file-name">{file.name}</div>
        <div className="contact-file-size">
          {(file.size / 1024).toFixed(1)} КБ
        </div>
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
          <h2 className="section-title-contacts">Напишите нам</h2>
          <p className="form-intro">
            Заполните форму, и мы ответим в течение 2 рабочих дней.
          </p>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Имя *</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="Ваше имя"
                />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  placeholder="Ваш email"
                />
                {errors.email && <span className="error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="subject">Тема обращения</label>
              <input
                id="subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                disabled={isSubmitting}
                placeholder="Тема вашего сообщения"
              />
              {errors.subject && <span className="error">{errors.subject}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="message">Сообщение</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                disabled={isSubmitting}
                rows="5"
                placeholder="Расскажите подробнее о вашем запросе..."
              ></textarea>
              <span className="char-counter">
                {formData.message.length} / 200
              </span>
              {errors.message && <span className="error">{errors.message}</span>}
            </div>

            <div className="form-group file-upload">
              <label className="file-label">
                <span>📎 Прикрепить файл (.pdf, .doc, .docx, .zip, .rar, до 20 МБ)</span>
                <input
                  id="file"
                  type="file"
                  name="file"
                  accept=".pdf,.doc,.docx,.zip,.rar"
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                />
              </label>
              
              {errors.file && <span className="error">{errors.file}</span>}
              <span className="file-hint">Макс. размер: 20 МБ</span>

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
                  disabled={isSubmitting}
                />
                <label htmlFor="consent" className='contacts-consent'>
                  Согласен на обработку персональных данных *
                </label>
              </div>
              {errors.privacy_agreement && (
                <span className="error">
                  {errors.privacy_agreement}
                </span>
              )}
            </div>

            <button 
              type="submit" 
              className="btn btn-primary contacts-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Отправка...' : 'Отправить сообщение'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}