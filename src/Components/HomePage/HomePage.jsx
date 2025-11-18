import React, { useState, useEffect } from 'react';
import { Heart, Cpu, Lightbulb, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import './homePage.css';

import { getGames, getVacancies } from '../../DataApi.js';

const imageModules = import.meta.glob('./img/*.png', { eager: true });
const images = {};
for (const path in imageModules) {
  const fileName = path.match(/\/([^/]+)\.png$/)[1];
  images[fileName] = imageModules[path].default;
}

const stats = [
  { label: "Выпущенных проектов", value: 6, suffix: "+" },
  { label: "Сотрудников в команде", value: 24, suffix: "+" },
  { label: "Лет на рынке", value: 4, suffix: "+" },
  { label: "Довольных игроков", value: 500000, suffix: "+" }
];

const values = [
  {
    icon: Heart,
    title: "Страсть к инди-играм",
    desc: "Создаём игры, в которые сами играли бы с удовольствием."
  },
  {
    icon: Cpu,
    title: "Техническая экспертиза",
    desc: "Глубокие знания движков, оптимизаций и кроссплатформенности."
  },
  {
    icon: Lightbulb,
    title: "Творческая свобода",
    desc: "Доверяем команде и даём пространство для смелых идей."
  }
];

export default function HomePage() {
  const [games, setGames] = useState([]);
  const [vacanciesCount, setVacanciesCount] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [loadedGames, loadedVacancies] = await Promise.all([
          getGames(),
          getVacancies()
        ]);
        setGames(loadedGames);
        setVacanciesCount(loadedVacancies.length);
      } catch (err) {
        console.error('Ошибка загрузки данных:', err);
      }
    };
    loadData();
  }, []);

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
  };

  return (
    <div className="homepage">
      {/* home-hero Section */}
      <section className="home-hero">
        <div className="home-container">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="home-hero-title"
          >
            MyGames: Создаём игры, <br/> в которые верим
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="home-hero-subtitle"
          >
            Независимая игровая студия, создающая уникальные, эмоциональные и технически безупречные проекты для PC и мобильных платформ.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="home-hero-buttons"
          >
            <a href="/games" className="btn btn-primary">Смотреть игры</a>
            <a href='/careers' className="btn btn-secondary">Карьера в MyGames</a>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="stats-home-container">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="stat-card"
              >
                <div className="stat-value">
                  {stat.label === "Довольных игроков" 
                    ? `${formatNumber(500000)}${stat.suffix}` 
                    : `${stat.value}${stat.suffix}`}
                </div>
                <div className="stat-label">{stat.label}</div>
              </motion.div>
            ))}
        </div>
      </section>

       {/* Featured Projects — обновлённый блок */}
      <section className="projects">
        <div className="home-container">
          <h2 className="section-title">Важные проекты</h2>
          <div className="projects-grid">
            {games.length > 0 ? (
              games.slice(0, 3).map((game, i) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.15 }}
                  className="project-card"
                >
                  <div className="project-image">
                    <img 
                      src={game.main_image || images.dnftm} 
                      alt={game.name} 
                      onError={(e) => { e.target.src = images.dnftm; }}
                    />
                  </div>
                  <div className="project-content">
                    <div>
                      <div className="project-header">
                        <h3 className="project-title">{game.name}</h3>
                        <div className="platform-badges">
                          {game.platforms?.includes("PC") && (
                            <span className="platform-badge">PC</span>
                          )}
                          {game.platforms?.includes("Mobile") && (
                            <span className="platform-badge mobile">Mobile</span>
                          )}
                        </div>
                      </div>
                      <p className="project-desc">{game.about_game}</p>
                    </div>
                    <a href={`/game/${game.id}`} className="project-link">
                      Подробнее
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </a>
                  </div>
                </motion.div>
              ))
            ) : (
              <p className="no-projects">Скоро выйдут новые игры 🚀</p>
            )}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="values">
        <div className="home-container">
          <h2 className="section-title">Почему выбирают нас</h2>
          <div className="values-grid">
            {values.map((val, i) => {
              const Icon = val.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.2 }}
                  className="value-card"
                >
                  <div className="value-icon">
                    <Icon />
                  </div>
                  <h3 className="value-title">{val.title}</h3>
                  <p className="value-desc">{val.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* We're Hiring — обновлённый блок */}
      {vacanciesCount > 0 && (
        <section className="hiring">
          <div className="home-container">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="hiring-content"
            >
              <Trophy className="hiring-icon" />
              <h2 className="hiring-title">Мы в поиске талантов</h2>
              <p className="hiring-text">
                В нашей команде сейчас открыто <span className="hiring-count">{vacanciesCount} вакансий</span>. Присоединяйся и создавай игры мечты!
              </p>
              <a href="/careers" className="btn btn-hiring">Смотреть вакансии</a>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
}
