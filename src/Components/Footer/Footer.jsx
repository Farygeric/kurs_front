import './footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-links">
          <a href="#">Политика конфиденциальности</a>
          <a href="#">Пользовательское соглашение</a>
        </div>
        <p className="mt-2">Создано с любовью для игроков и разработчиков.</p>
        <p>© 2021–2025 MyGames. Все права защищены.</p>
      </div>
    </footer>
  );
}