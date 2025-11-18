import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import './gamesPage.css';

import { getGames } from '../../DataApi.js';

export default function GamePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const trailerRef = useRef(null);
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTrailerVisible, setIsTrailerVisible] = useState(false);

  useEffect(() => {
    const loadGame = async () => {
      try {
        const allGames = await getGames();
        const found = allGames.find(g => g.id === Number(id));
        if (found) {
          setGame(found);
        } else {
          navigate('/games', { replace: true });
        }
      } catch (err) {
        console.error('Ошибка загрузки игры:', err);
        navigate('/games');
      } finally {
        setLoading(false);
      }
    };
    loadGame();
  }, [id, navigate]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsTrailerVisible(entry.isIntersecting),
      { threshold: 0.5 }
    );
    if (trailerRef.current) observer.observe(trailerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) {
    return (
      <div className="game-page">
        <div className="loading">Загрузка игры...</div>
      </div>
    );
  }

  if (!game) return null;

  const cleanTrailerUrl = (url) => {
    const u = (url || '').trim();
    if (!u) return '';
    if (u.includes('youtube.com/watch?v=')) {
      const v = u.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${v}`;
    }
    if (u.includes('youtu.be/')) {
      const v = u.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${v}`;
    }
    return u.includes('embed') ? u : '';
  };

  const trailerEmbed = cleanTrailerUrl(game.trailer_link);

  return (
    <div className="game-page">
      {/* Hero Section — обновлён: жанры под описанием */}
      <section className="game-hero">
        <div className="game-hero-content">
          <div className="game-hero-text">
            <h1 className="game-hero-title">{game.name}</h1>
            
            {/* Описание */}
            <p className="game-hero-desc">{game.about_game}</p>

            {/* Жанры — прямо под описанием */}
            {game.genres && game.genres.length > 0 && (
              <div className="game-hero-genres">
                <strong>Жанры:</strong> {game.genres.join(', ')}
              </div>
            )}

            {/* Кнопки магазинов — умные и адаптивные */}
            <div className="game-hero-links">
              {game.platforms?.includes('PC') && game.links?.steam ? (
                <a
                  href={game.links.steam.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  🎮 В Steam
                </a>
              ) : game.platforms?.includes('PC') ? (
                <span className="btn btn-disabled" title="Скоро в Steam">
                  🎮 Скоро в Steam
                </span>
              ) : null}

              {game.platforms?.includes('Mobile') && game.links?.googlePlay ? (
                <a
                  href={game.links.googlePlay.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  🛒 Google Play
                </a>
              ) : game.platforms?.includes('Mobile') && game.links?.appStore ? (
                <a
                  href={game.links.appStore.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  📱 App Store
                </a>
              ) : game.platforms?.includes('Mobile') ? (
                <span className="btn btn-disabled" title="Скоро на мобильных">
                  📱 Скоро на мобильных
                </span>
              ) : null}
            </div>
          </div>
          <div className="game-hero-image">
            <img 
              src={game.main_image || 'https://placehold.co/600x400/1a1a2a/666?text=No+Cover'}
              alt={game.name}
              onError={(e) => { e.target.src = 'https://placehold.co/600x400/1a1a2a/666?text=No+Cover'; }}
            />
          </div>
        </div>
      </section>

      {/* Media Gallery */}
      <section className="media-gallery" id="media">
        <div className="container">
          {/* Screenshots */}
          {game.game_images && game.game_images.length > 0 && (
            <>
              <h3 className="media-title">Скриншоты</h3>
              <div className="screenshots-grid">
                {game.game_images.map((url, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.03, y: -5 }}
                    className="screenshot-item"
                  >
                    <img 
                      src={url} 
                      alt={`Скриншот ${i + 1}`} 
                      onError={(e) => { e.target.src = 'https://placehold.co/300x200/1a1a2a/444?text=Broken'; }}
                    />
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {/* Trailer */}
          {trailerEmbed && (
            <div ref={trailerRef} className="trailer-section">
              <h3 className="media-title">Трейлер</h3>
              <div className="video-wrapper">
                <iframe
                  src={`${trailerEmbed}?autoplay=${isTrailerVisible ? 1 : 0}&mute=1&rel=0`}
                  title="Трейлер игры"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Share */}
      <section className="share-section">
        <div className="container">
          <p>Расскажите друзьям:</p>
          <div className="share-buttons">
            {['𝕏', '💬', '🎮'].map((icon, i) => (
              <button key={i} className="share-btn" aria-label={`Поделиться в ${icon}`}>
                {icon}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}