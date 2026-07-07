const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../../data/db_fallback.json');

const initFallbackDb = () => {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify({ users: [], tasks: [] }, null, 2));
  }
};

const readData = () => {
  initFallbackDb();
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading fallback DB:', error);
    return { users: [], tasks: [] };
  }
};

const writeData = (data) => {
  initFallbackDb();
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing fallback DB:', error);
  }
};

module.exports = {
  readData,
  writeData,
};
