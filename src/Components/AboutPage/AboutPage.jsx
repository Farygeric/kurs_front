import React, { useState } from 'react';
import { 
  Target, Rocket, Users, Code, Megaphone, Settings, 
  ChevronDown, Mail, Calendar, Globe, MapPin 
} from 'lucide-react';
import { motion } from 'framer-motion';
import './AboutPage.css';

const timeline = [
  { year: "2021", title: "Основание", desc: "Студия MyGames была основана в Санкт-Петербурге группой энтузиастов инди-разработки.", icon: Rocket },
  { year: "2022", title: "Первый релиз", desc: "Выход первой игры «Pixel Haven» на iOS и Android — более 100 тыс. загрузок за 3 месяца.", icon: Calendar },
  { year: "2023", title: "Выход на PC", desc: "Релиз «Starlight Drift» в Steam. Игра попала в топ-10 новинок недели.", icon: Code },
  { year: "2024", title: "Рост команды", desc: "Команда выросла до 24 человек. Открыты офисы в Москве и Казани.", icon: Users },
  { year: "2025", title: "Новые горизонты", desc: "Запуск кроссплатформенного проекта «Chrono Siege» и сотрудничество с международными издателями.", icon: Globe }
];

const departments = [
  {
    id: "leadership",
    name: "Руководство",
    icon: Users,
    description: "Определяет стратегию, ценности и долгосрочные цели студии. Принимает ключевые решения по продуктам и партнерствам.",
    roles: [
      "Генеральный директор (CEO)",
      "Технический директор (CTO)",
      "Операционный директор (COO)",
    ]
  },
  {
    id: "dev",
    name: "Разработка игр",
    icon: Code,
    description: "Отвечает за создание игр — от прототипирования до релиза и поддержки. Включает программистов, гейм-дизайнеров и художников.",
    roles: [
      "Lead разработчик",
      "Гейм-дизайнер",
      "2D/3D художник",
      "Звукорежиссёр"
    ]
  },
  {
    id: "marketing",
    name: "Маркетинг и PR",
    icon: Megaphone,
    description: "Формирует имидж бренда, продвигает игры, управляет коммуникацией с игроками и медиа.",
    roles: [
      "Руководитель отдела маркетинга",
      "SMM-менеджер",
      "Контент-мейкер",
      "PR-специалист",
      "Аналитик"
    ]
  },
  {
    id: "ops",
    name: "Операционный отдел",
    icon: Settings,
    description: "Обеспечивает бесперебойную работу студии: финансы, HR, юридическое сопровождение, поддержка инфраструктуры.",
    roles: [
      "HR-менеджер",
      "Финансовый аналитик",
      "Юрист",
      "Администратор офиса"
    ]
  }
];

// Глобальный компонент иконки для таймлайна
const TimelineIcon = ({ Icon, isActive }) => (
  <div className={`timeline-icon ${isActive ? 'active' : ''}`}>
    <Icon size={20} />
  </div>
);

export default function AboutPage() {
  const [activeDept, setActiveDept] = useState(null);

  const toggleDept = (id) => {
    setActiveDept(activeDept === id ? null : id);
  };

  return (
    <div className="about-page">
      {/* Hero — только заголовок */}
      <section className="about-hero">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="hero-title"
          >
            Студия MyGames
          </motion.h1>
        </div>
      </section>

      <section className='sections'>
      {/* Миссия — отдельная секция */}
        <section className="mission-section">
          <div className="container">
            <div className="section-header">
              <div className="icon-circle">
                <Target size={28} />
              </div>
              <h2 className="section-title">Миссия</h2>
            </div>
            <p className="section-text">
              Создавать игры, которые вдохновляют, удивляют и объединяют игроков по всему миру. 
              Мы верим, что инди-разработка — это не про бюджет, а про смелость, искренность и любовь к игре.
            </p>
          </div>
        </section>

        {/* Видение — отдельная секция */}
        <section className="vision-section">
          <div className="container">
            <div className="section-header">
              <div className="icon-circle secondary">
                <Rocket size={28} />
              </div>
              <h2 className="section-title">Видение</h2>
            </div>
            <p className="section-text">
              Стать одной из ведущих независимых игровых студий Европы, известной качеством проектов, 
              инновационным подходом и сильной корпоративной культурой.
            </p>
          </div>
        </section>
      </section> 

      {/* История компании — переработанный горизонтальный таймлайн */}
      <section className="history-section">
        <div className="container-team">
          <div className="section-header center">
            <div className="icon-circle accent">
              <Calendar size={28} />
            </div>
            <h2 className="section-title">История компании</h2>
          </div>

          <div className="modern-timeline">
            {timeline.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={i}
                  className="timeline-step"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.15 }}
                >
                  <div className="timeline-marker">
                    <TimelineIcon Icon={Icon} isActive={i === timeline.length - 1} />
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-year">{item.year}</div>
                    <h3 className="timeline-title">{item.title}</h3>
                    <p className="timeline-desc">{item.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Команда */}
      <section className="team-section">
        <div className="container-team">
          <h2 className="section-title big-title">Команда</h2>
          <div className="departments-grid">
            {departments.map((dept, index) => {
              const Icon = dept.icon;
              return (
                <motion.div
                  key={dept.id}
                  className="dept-card"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <div className="dept-icon">
                    <Icon />
                  </div>
                  <h3 className="dept-name">{dept.name}</h3>
                  <p className="dept-desc">{dept.description}</p>
                  <ul className="roles-list">
                    {dept.roles.map((role, idx) => (
                      <li key={idx}>{role}</li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>


      {/* CTA — призыв связаться */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <Mail className="cta-icon" size={48} />
            <h2 className="cta-title">Готовы к сотрудничеству?</h2>
            <p className="cta-text">
              Хотите предложить партнёрство, обсудить интеграцию или просто задать вопрос? 
              Напишите нам — мы отвечаем в течение 24 часов.
            </p>
            <a href="/contacts" className="btn btn-primary cta-button">
              Связаться с нами
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}