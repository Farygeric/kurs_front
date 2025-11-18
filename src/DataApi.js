const BASE_URL = '../public/data';

const LS_KEYS = {
  admins: 'mygames_admins',
  games: 'mygames_games',
  vacancies: 'mygames_vacancies',
  applications: 'mygames_applications',
  proposals: 'mygames_proposals',
  departments: 'mygames_departments',
};

const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));
const clone = (obj) => JSON.parse(JSON.stringify(obj));

const loadJSON = async (filename) => {
  try {
    const res = await fetch(`${BASE_URL}/${filename}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`⚠️ Не удалось загрузить ${filename}.json — используем пустой массив.`);
    return { [filename]: [] };
  }
};

const readLS = (key) => {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
};

const writeLS = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const initDataCache = async () => {
  if (!readLS(LS_KEYS.games)) {
    console.log('📥 Инициализация localStorage из JSON-файлов...');
    const [admins, games, vacancies, apps, props, deps] = await Promise.all([
      loadJSON('admin'),
      loadJSON('games'),
      loadJSON('vacancies'),
      loadJSON('applications'),
      loadJSON('proposals'),
      loadJSON('departments'),
    ]);

    writeLS(LS_KEYS.admins, admins.admins || []);
    writeLS(LS_KEYS.games, games.games || []);
    writeLS(LS_KEYS.vacancies, vacancies.vacancies || []);
    writeLS(LS_KEYS.applications, apps.applications || []);
    writeLS(LS_KEYS.proposals, props.proposals || []);
    writeLS(LS_KEYS.departments, deps.departments || []);
  }
};



export const getDepartments = () => Promise.resolve(clone(readLS(LS_KEYS.departments) || []));
export const getGames = () => Promise.resolve(clone(readLS(LS_KEYS.games) || []));
export const getVacancies = () => Promise.resolve(clone(readLS(LS_KEYS.vacancies) || []));
export const getApplications = () => Promise.resolve(clone(readLS(LS_KEYS.applications) || []));
export const getProposals = () => Promise.resolve(clone(readLS(LS_KEYS.proposals) || []));

const uploadFileMock = async (file, gameId, type, index = null) => {
  if (!file || file === 'DELETE') return '';
  const base = `game${gameId}`;
  const suffix = 
    type === 'main' ? '_main_img' :
    `_img_${index}`;
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  return `images/games/game${gameId}/${base}${suffix}.${ext}`;
};

export const createGame = async (gameData, coverFile, screenshotFiles = []) => {
  await delay();
  const games = readLS(LS_KEYS.games) || [];
  const newId = Math.max(0, ...games.map(g => g.id)) + 1;

  const main_image = coverFile ? await uploadFileMock(coverFile, newId, 'main') : '';
  const game_images = [];
  for (let i = 0; i < Math.min(screenshotFiles.length, 6); i++) {
    const p = await uploadFileMock(screenshotFiles[i], newId, 'screen', i + 1);
    if (p) game_images.push(p);
  }

  const newGame = {
    id: newId,
    name: gameData.name.trim(),
    main_image,
    game_images,
    platforms: gameData.platforms,
    genres: gameData.genres,
    trailer_link: (gameData.trailer_link || '').trim(),
    about_game: gameData.about_game.trim(),
  };

  games.push(newGame);
  writeLS(LS_KEYS.games, games);
  return clone(newGame);
};

export const updateGame = async (
  id,
  gameData,
  coverFile = null,
  newScreenshotFiles = [],
  deleteCover = false,
  remainingExistingScreens = []
) => {
  await delay();
  const games = readLS(LS_KEYS.games) || [];
  const game = games.find(g => g.id === id);
  if (!game) throw new Error('Игра не найдена');

  if (deleteCover) game.main_image = '';

  if (coverFile && coverFile !== 'DELETE') {
    game.main_image = await uploadFileMock(coverFile, id, 'main');
  }


  let finalScreens = [...remainingExistingScreens];
  if (newScreenshotFiles.length > 0) {
    const slots = Math.max(0, 6 - finalScreens.length);
    for (let i = 0; i < Math.min(newScreenshotFiles.length, slots); i++) {
      const path = await uploadFileMock(newScreenshotFiles[i], id, 'screen', finalScreens.length + i + 1);
      if (path) finalScreens.push(path);
    }
  }

  Object.assign(game, {
    name: gameData.name.trim(),
    platforms: gameData.platforms,
    genres: gameData.genres,
    trailer_link: (gameData.trailer_link || '').trim(),
    about_game: gameData.about_game.trim(),
    game_images: finalScreens,
  });

  writeLS(LS_KEYS.games, games);
  return clone(game);
};

export const deleteGame = async (id) => {
  await delay();
  const games = readLS(LS_KEYS.games) || [];
  const filtered = games.filter(g => g.id !== id);
  const changed = games.length !== filtered.length;
  if (changed) writeLS(LS_KEYS.games, filtered);
  return changed;
};

export const createVacancy = async (data) => {
  await delay();
  const list = readLS(LS_KEYS.vacancies) || [];
  const newId = Math.max(0, ...list.map(v => v.id)) + 1;
  const item = { id: newId, ...data };
  list.push(item);
  writeLS(LS_KEYS.vacancies, list);
  return clone(item);
};

export const updateVacancy = async (id, updates) => {
  await delay();
  const list = readLS(LS_KEYS.vacancies) || [];
  const item = list.find(v => v.id === id);
  if (item) Object.assign(item, updates);
  writeLS(LS_KEYS.vacancies, list);
  return clone(item);
};

export const deleteVacancy = async (id) => {
  await delay();
  const list = readLS(LS_KEYS.vacancies) || [];
  const filtered = list.filter(v => v.id !== id);
  const changed = list.length !== filtered.length;
  if (changed) writeLS(LS_KEYS.vacancies, filtered);
  return changed;
};

export const updateApplicationStatus = async (id, status) => {
  await delay();
  const list = readLS(LS_KEYS.applications) || [];
  const item = list.find(a => a.id === id);
  if (item) item.status = status;
  writeLS(LS_KEYS.applications, list);
  return clone(item);
};

export const updateProposalStatus = async (id, status) => {
  await delay();
  const list = readLS(LS_KEYS.proposals) || [];
  const item = list.find(p => p.id === id);
  if (item) item.status = status;
  writeLS(LS_KEYS.proposals, list);
  return clone(item);
};

export const deleteApplication = async (id) => {
  const list = readLS(LS_KEYS.applications) || [];
  const filtered = list.filter(a => a.id !== id);
  const changed = list.length !== filtered.length;
  if (changed) writeLS(LS_KEYS.applications, filtered);
  return changed;
};

export const deleteProposal = async (id) => {
  const list = readLS(LS_KEYS.proposals) || [];
  const filtered = list.filter(p => p.id !== id);
  const changed = list.length !== filtered.length;
  if (changed) writeLS(LS_KEYS.proposals, filtered);
  return changed;
};

export const exportApplicationsToCSV = () => {
  const apps = readLS(LS_KEYS.applications) || [];
  const headers = ['ID', 'Вакансия_ID', 'Имя', 'Email', 'Телефон', 'Сообщение', 'Резюме', 'Согласие', 'Статус'];
  const rows = apps.map(a => [
    a.id,
    a.vacancy_id || '',
    `"${a.name}"`,
    a.email,
    a.phone || '',
    `"${(a.message || '').replace(/"/g, '""')}"`,
    a.resume || '',
    a.privacy_agreement ? 'Да' : 'Нет',
    a.status || 'новый'
  ]);

  const csv = 'data:text/csv;charset=utf-8,\uFEFF' + 
    [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
  
  const a = document.createElement('a');
  a.href = encodeURI(csv);
  a.download = 'applications_mygames.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

export const exportProposalsToCSV = () => {
  const props = readLS(LS_KEYS.proposals) || [];
  const headers = ['ID', 'Имя', 'Email', 'Тема', 'Сообщение', 'Файл', 'Согласие', 'Статус'];
  const rows = props.map(p => [
    p.id,
    `"${p.name}"`,
    p.email,
    `"${p.subject}"`,
    `"${(p.message || '').replace(/"/g, '""')}"`,
    p.file_src || '',
    p.privacy_agreement ? 'Да' : 'Нет',
    p.status || 'новый'
  ]);

  const csv = 'data:text/csv;charset=utf-8,\uFEFF' + 
    [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
  
  const a = document.createElement('a');
  a.href = encodeURI(csv);
  a.download = 'proposals_mygames.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};


export const createApplication = async (data) => {
  await delay();
  const apps = readLS(LS_KEYS.applications) || [];
  const newId = Math.max(0, ...apps.map(a => a.id)) + 1;
  
  const newItem = {
    id: newId,
    vacancy_id: data.vacancy_id,
    name: data.name,
    email: data.email,
    phone: data.phone,
    message: data.message,
    resume: data.resume,
    privacy_agreement: data.privacy_agreement,
    status: 'новый' // по умолчанию
  };

  apps.push(newItem);
  writeLS(LS_KEYS.applications, apps);
  return clone(newItem);
};

export const createProposal = async (data) => {
  await delay();
  const proposals = readLS(LS_KEYS.proposals) || [];
  const newId = Math.max(0, ...proposals.map(p => p.id)) + 1;
  let fileSrc = '';
  if (data.file && data.file !== 'DELETE') {
    const ext = (data.file.name.split('.').pop() || 'bin').toLowerCase();
    fileSrc = `uploads/proposals/proposal_${newId}.${ext}`;
  }

  const newItem = {
    id: newId,
    name: data.name.trim(),
    email: data.email.trim(),
    subject: (data.subject || '').trim(),
    message: (data.message || '').trim(),
    file_src: fileSrc, // ← храним только путь/имя, не сам файл (Blob не сериализуется!)
    privacy_agreement: data.privacy_agreement,
    status: 'новый',
    created_at: new Date().toISOString(),
  };

  proposals.push(newItem);
  writeLS(LS_KEYS.proposals, proposals);
  return clone(newItem);
};

export const authenticate = async (login, password) => {
  const admins = readLS(LS_KEYS.admins) || [];
  const user = admins.find(a => a.login === login && a.password === password);
  return user ? { id: user.id, login: user.login, role: user.role } : null;
};
