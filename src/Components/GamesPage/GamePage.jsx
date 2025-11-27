import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import './gamesPage.css';
import { getGames } from '../../api/games.js';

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

    const clean = u.replace(/\s+/g, '');

    if (clean.includes('youtube.com/watch?v=')) {
      const v = clean.split('v=')[1]?.split('&')[0];
      return v ? `https://www.youtube.com/embed/${v}` : ''; 
    }
    if (clean.includes('youtu.be/')) {
      const v = clean.split('youtu.be/')[1]?.split('?')[0];
      return v ? `https://www.youtube.com/embed/${v}` : ''; 
    }
    if (clean.includes('/embed/')) {
      return clean;
    }
    return `https://www.youtube.com/embed/${clean}`;
  };

  const trailerEmbed = cleanTrailerUrl(game.trailer_link);
  const getLinkByLabel = (label) => {
    return game.links?.find(link => 
      link.label?.toLowerCase().includes(label.toLowerCase()) ||
      link.url?.toLowerCase().includes(label.toLowerCase())
    );
  };

  const steamLink = getLinkByLabel('steam');
  const googlePlayLink = getLinkByLabel('google') || getLinkByLabel('play');
  const appStoreLink = getLinkByLabel('app') || getLinkByLabel('store');

  return (
    <div className="game-page">
      <section className="game-hero">
        <div className="game-hero-content">
          <div className="game-hero-text">
            <h1 className="game-hero-title">{game.name}</h1>
            <p className="game-hero-desc">{game.about_game}</p>

            {game.genres && game.genres.length > 0 && (
              <div className="game-hero-genres">
                <strong>Жанры:</strong> {game.genres.join(', ')}
              </div>
            )}

            <div className="game-hero-links">
              {game.platforms?.includes('PC') && steamLink ? (
                <a
                  href={steamLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  В Steam
                </a>
              ) : game.platforms?.includes('PC') ? (
                <span className="btn btn-disabled" title="Скоро в Steam">
                  Скоро в Steam
                </span>
              ) : null}

              {game.platforms.includes('Mobile') && (googlePlayLink || appStoreLink) ? (
                googlePlayLink ? (
                  <a
                    href={googlePlayLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    Google Play
                  </a>
                ) : appStoreLink ? (
                  <a
                    href={appStoreLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    App Store
                  </a>
                ) : null
              ) : game.platforms?.includes('Mobile') ? (
                <span className="btn btn-disabled" title="Скоро на мобильных">
                  Скоро на мобильных
                </span>
              ) : null}
            </div>
          </div>
          <div className="game-hero-image">
            <img 
              src={game.main_image?.url || 'https://placehold.co/600x400/1a1a2a/666?text=No+Cover'}
              alt={game.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://placehold.co/600x400/1a1a2a/666?text=No+Cover';
              }}
            />
          </div>
        </div>
      </section>

      <section className="media-gallery" id="media">
        <div className="games-container"> 
          {game.screenshots && game.screenshots.length > 0 && (
            <>
              <h3 className="media-title">Скриншоты</h3>
              <div className="screenshots-grid">
                {game.screenshots.map((screen, i) => (
                  <motion.div
                    key={screen.id || i}
                    className="screenshot-item"
                  >
                    <img 
                      src={screen.url}
                      alt={`Скриншот ${i + 1}`}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/300x200/1a1a2a/444?text=Broken';
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {trailerEmbed && (
            <div ref={trailerRef} className="trailer-section">
              <h3 className="media-title">Трейлер</h3>
              <div className="video-wrapper">
                <iframe
                  src={`${trailerEmbed}?autoplay=${isTrailerVisible ? 1 : 0}&mute=1&rel=0`}
                  title="Трейлер игры"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}