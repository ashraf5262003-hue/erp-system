const { app, BrowserWindow } = require('electron');
const path = require('path');

// Set production environment so that server serves compiled static files
process.env.NODE_ENV = 'production';

// Start the Express server directly
try {
  console.log("Starting backend server in Electron environment...");
  require('../dist/server.cjs');
} catch (err) {
  console.error("Failed to start server.cjs in Electron main process:", err);
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "ERP SANABEL",
    autoHideMenuBar: true, // Hides the top file menu for a cleaner look
    icon: path.join(__dirname, '../public/favicon.ico'), // Desktop icon if available
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Wait 1.5 seconds for Express to warm up, then load the home page
  setTimeout(() => {
    mainWindow.loadURL('http://localhost:3000');
  }, 1500);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  // On OS X it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
