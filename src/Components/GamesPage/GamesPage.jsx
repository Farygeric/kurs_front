import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './gamesPage.css';
import { getGames, getGameData } from '../../api/games.js'; 

export default function GamesPage() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);

  const [allPlatforms, setAllPlatforms] = useState([]);
  const [allGenres, setAllGenres] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const [gamesData, gameMetadata] = await Promise.all([
          getGames(),
          getGameData()
        ]);

        if (isMounted) {
          setGames(Array.isArray(gamesData) ? gamesData : []);
          
          setAllPlatforms(
            Array.isArray(gameMetadata.platforms)
              ? gameMetadata.platforms.map(p => p.name)  
              : []
          );
          setAllGenres(
            Array.isArray(gameMetadata.genres)
              ? gameMetadata.genres.map(g => g.name)   
              : []
          );
        }
      } catch (err) {
        console.error('Ошибка загрузки данных:', err);
        if (isMounted) {
          setGames([]);
          setAllPlatforms([]);
          setAllGenres([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const togglePlatform = (platform) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform]
    );
  };

  const toggleGenre = (genre) => {
    setSelectedGenres(prev =>
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    );
  };

  const filteredGames = useMemo(() => {
    return games.filter(game => {
      const platformMatch = selectedPlatforms.length === 0 ||
        selectedPlatforms.some(p => game.platforms?.includes(p));
      const genreMatch = selectedGenres.length === 0 ||
        selectedGenres.some(g => game.genres?.includes(g));
      return platformMatch && genreMatch;
    });
  }, [games, selectedPlatforms, selectedGenres]);

  if (loading) {
    return (
      <div className="games-page">
        <div className="loading">Загрузка игр...</div>
      </div>
    );
  }

  return (
    <div className="games-page">
      <section className="games-hero">
        <div className="games-container">
          <h1 className="section-title">Наши игры</h1>
          <p className="games-hero-subtitle">
            Исследуйте нашу вселенную проектов — от уютных инди-игр до масштабных стратегий.
          </p>
        </div>
      </section>

      <section className="filters-section">
        <div className="games-container">
          <div className="filters-grid">
            <div className="filter-group">
              <h3 className="filter-title">Платформа</h3>
              <div className="filter-buttons">
                {allPlatforms.map(platform => (
                  <button
                    key={platform}
                    className={`filter-btn ${selectedPlatforms.includes(platform) ? 'active' : ''}`}
                    onClick={() => togglePlatform(platform)}
                  >
                    {platform}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <h3 className="filter-title">Жанр</h3>
              <div className="filter-buttons">
                {allGenres.map(genre => (
                  <button
                    key={genre}
                    className={`filter-btn ${selectedGenres.includes(genre) ? 'active' : ''}`}
                    onClick={() => toggleGenre(genre)}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="games-grid-section">
        <div className="games-container">
          <AnimatePresence>
            {filteredGames.length > 0 ? (
              <div className="games-grid">
                {filteredGames.map((game, i) => (
                  <motion.div
                    key={game.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="game-card"
                  >
                    <div className="game-cover">
                      <img 
                        src={game.main_image?.url || 'https://placehold.co/600x400/1a1a2a/666?text=No+Cover'}
                        alt={game.name || 'Игра'}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://placehold.co/600x400/1a1a2a/666?text=No+Cover';
                        }}
                      />
                    </div>
                    <div className="game-info">
                      <div className="game-header">
                        <h3 className="game-title">{game.name || 'Без названия'}</h3>
                        <div className="platform-badges">
                          {Array.isArray(game.platforms) && game.platforms.map(platform => (
                            <span
                              key={platform}
                              className={`platform-badge ${platform.toLowerCase() === 'mobile' ? 'mobile' : ''}`}
                            >
                              {platform}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="game-desc">{game.about_game || 'Описание отсутствует'}</p>
                      <a href={`/game/${game.id}`} className="game-link">
                        Подробнее
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                          <polyline points="12 5 19 12 12 19"></polyline>
                        </svg>
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="empty-state"
              >
                <div className="empty-icon">🎮</div>
                <h3>Игры не найдены</h3>
                <p>Попробуйте изменить фильтры — возможно, вы слишком строги к своей будущей любимой игре!</p>
                <button 
                  className="btn btn-secondary reset-btn"
                  onClick={() => {
                    setSelectedPlatforms([]);
                    setSelectedGenres([]);
                  }}
                >
                  Сбросить фильтры
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}