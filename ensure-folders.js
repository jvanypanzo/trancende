const fs = require('fs');
const folders = [
  'nginx/ssl',
];

folders.forEach((folder) => {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
    console.log(`Criada: ${folder}`);
  }
});