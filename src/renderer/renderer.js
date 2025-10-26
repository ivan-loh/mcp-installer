// Popular MCP servers with their configurations
const POPULAR_SERVERS = [
  {
    name: 'filesystem',
    package: '@modelcontextprotocol/server-filesystem',
    description: 'File system access for reading and writing files',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-filesystem', '/path/to/allowed/directory']
  },
  {
    name: 'github',
    package: '@modelcontextprotocol/server-github',
    description: 'GitHub integration for repository management',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-github'],
    env: { GITHUB_TOKEN: 'your_token_here' }
  },
  {
    name: 'git',
    package: '@modelcontextprotocol/server-git',
    description: 'Git operations support',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-git']
  },
  {
    name: 'postgres',
    package: '@modelcontextprotocol/server-postgres',
    description: 'PostgreSQL database access',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-postgres'],
    env: { POSTGRES_CONNECTION_STRING: 'postgresql://user:pass@localhost/db' }
  },
  {
    name: 'sqlite',
    package: '@modelcontextprotocol/server-sqlite',
    description: 'SQLite database access',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-sqlite', '/path/to/database.db']
  }
];

let currentConfig = null;

// UI Elements
const serverList = document.getElementById('server-list');
const configPathEl = document.getElementById('config-path');
const configJsonEl = document.getElementById('config-json');
const statusMessage = document.getElementById('status-message');
const loadingOverlay = document.getElementById('loading-overlay');
const loadingMessage = document.getElementById('loading-message');

// Tab Navigation
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    switchTab(tab);
  });
});

function switchTab(tabName) {
  // Update navigation
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

  // Update content
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });
  document.getElementById(`${tabName}-tab`).classList.add('active');

  // Load data if needed
  if (tabName === 'config') {
    loadConfig();
  }
}

// Loading overlay
function showLoading(message = 'Loading...') {
  loadingMessage.textContent = message;
  loadingOverlay.classList.add('active');
}

function hideLoading() {
  loadingOverlay.classList.remove('active');
}

// Status message
function setStatus(message, type = 'info') {
  statusMessage.textContent = message;
  statusMessage.className = `status-${type}`;
  setTimeout(() => {
    statusMessage.textContent = 'Ready';
    statusMessage.className = '';
  }, 5000);
}

// Initialize the app
async function init() {
  try {
    showLoading('Initializing...');

    // Load config path
    const configPath = await window.electronAPI.getConfigPath();
    configPathEl.textContent = configPath;

    // Load current config
    await loadCurrentConfig();

    // Render server list
    await renderServerList();

    hideLoading();
    setStatus('Ready', 'success');
  } catch (error) {
    console.error('Initialization error:', error);
    hideLoading();
    setStatus('Error initializing app', 'error');
  }
}

// Load current configuration from file
async function loadCurrentConfig() {
  try {
    currentConfig = await window.electronAPI.readConfig();
    if (!currentConfig.mcpServers) {
      currentConfig.mcpServers = {};
    }
  } catch (error) {
    console.error('Error loading config:', error);
    currentConfig = { mcpServers: {} };
  }
}

// Render server list
async function renderServerList() {
  serverList.innerHTML = '';

  for (const server of POPULAR_SERVERS) {
    const card = createServerCard(server);
    serverList.appendChild(card);
  }

  // Also add configured servers that aren't in the popular list
  if (currentConfig && currentConfig.mcpServers) {
    const configuredServers = Object.keys(currentConfig.mcpServers);
    const popularServerNames = POPULAR_SERVERS.map(s => s.name);

    configuredServers.forEach(serverName => {
      if (!popularServerNames.includes(serverName)) {
        const serverConfig = currentConfig.mcpServers[serverName];
        const customServer = {
          name: serverName,
          description: 'Custom server',
          command: serverConfig.command,
          args: serverConfig.args,
          env: serverConfig.env
        };
        const card = createServerCard(customServer, true);
        serverList.appendChild(card);
      }
    });
  }
}

// Create server card element
function createServerCard(server, isCustom = false) {
  const isConfigured = currentConfig?.mcpServers?.[server.name] !== undefined;

  const card = document.createElement('div');
  card.className = 'server-card';

  card.innerHTML = `
    <div class="server-card-header">
      <div>
        <h3>${server.name}</h3>
        <span class="server-status ${isConfigured ? 'installed' : 'not-installed'}">
          ${isConfigured ? 'Configured' : 'Not Configured'}
        </span>
      </div>
    </div>
    <div class="server-card-body">
      <p class="server-info">${server.description}</p>
      ${server.package ? `<p class="server-info"><strong>Package:</strong> ${server.package}</p>` : ''}
      <p class="server-info"><strong>Command:</strong> ${server.command}</p>
    </div>
    <div class="server-card-footer">
      ${!isConfigured ? `
        <button class="btn btn-primary btn-small add-to-config-btn" data-server='${JSON.stringify(server)}'>
          Add to Config
        </button>
      ` : `
        <button class="btn btn-success btn-small" disabled>
          ✓ Configured
        </button>
        <button class="btn btn-danger btn-small remove-from-config-btn" data-name="${server.name}">
          Remove
        </button>
      `}
    </div>
  `;

  // Add event listeners
  const addBtn = card.querySelector('.add-to-config-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => addServerToConfig(server));
  }

  const removeBtn = card.querySelector('.remove-from-config-btn');
  if (removeBtn) {
    removeBtn.addEventListener('click', () => removeServerFromConfig(server.name));
  }

  return card;
}

// Add server to configuration
async function addServerToConfig(server) {
  try {
    showLoading(`Adding ${server.name} to configuration...`);

    // Reload current config to ensure we have latest
    await loadCurrentConfig();

    // Add server to config
    currentConfig.mcpServers[server.name] = {
      command: server.command,
      args: server.args
    };

    if (server.env) {
      currentConfig.mcpServers[server.name].env = server.env;
    }

    // Save config
    await window.electronAPI.writeConfig(currentConfig);

    hideLoading();
    setStatus(`${server.name} added to configuration`, 'success');

    // Refresh the server list
    await renderServerList();
  } catch (error) {
    console.error('Error adding server:', error);
    hideLoading();
    setStatus(`Error adding ${server.name}`, 'error');
  }
}

// Remove server from configuration
async function removeServerFromConfig(serverName) {
  try {
    showLoading(`Removing ${serverName} from configuration...`);

    // Reload current config
    await loadCurrentConfig();

    // Remove server from config
    delete currentConfig.mcpServers[serverName];

    // Save config
    await window.electronAPI.writeConfig(currentConfig);

    hideLoading();
    setStatus(`${serverName} removed from configuration`, 'success');

    // Refresh the server list
    await renderServerList();
  } catch (error) {
    console.error('Error removing server:', error);
    hideLoading();
    setStatus(`Error removing ${serverName}`, 'error');
  }
}

// Add custom server
document.getElementById('add-server-btn').addEventListener('click', async () => {
  const name = document.getElementById('server-name').value.trim();
  const command = document.getElementById('server-command').value.trim();
  const argsStr = document.getElementById('server-args').value.trim();
  const envStr = document.getElementById('server-env').value.trim();

  if (!name || !command) {
    setStatus('Please fill in server name and command', 'error');
    return;
  }

  try {
    showLoading(`Adding custom server ${name}...`);

    // Parse arguments
    const args = argsStr ? argsStr.split(',').map(arg => arg.trim()) : [];

    // Parse environment variables
    let env = {};
    if (envStr) {
      try {
        env = JSON.parse(envStr);
      } catch (error) {
        hideLoading();
        setStatus('Invalid JSON format for environment variables', 'error');
        return;
      }
    }

    // Reload current config
    await loadCurrentConfig();

    // Add server to config
    currentConfig.mcpServers[name] = {
      command,
      args
    };

    if (Object.keys(env).length > 0) {
      currentConfig.mcpServers[name].env = env;
    }

    // Save config
    await window.electronAPI.writeConfig(currentConfig);

    // Clear form
    document.getElementById('server-name').value = '';
    document.getElementById('server-command').value = '';
    document.getElementById('server-args').value = '';
    document.getElementById('server-env').value = '';

    hideLoading();
    setStatus(`Custom server ${name} added`, 'success');

    // Refresh the server list
    await renderServerList();
  } catch (error) {
    console.error('Error adding custom server:', error);
    hideLoading();
    setStatus('Error adding custom server', 'error');
  }
});

// Configuration tab functionality
async function loadConfig() {
  try {
    await loadCurrentConfig();
    configJsonEl.value = JSON.stringify(currentConfig, null, 2);
  } catch (error) {
    console.error('Error loading config:', error);
    setStatus('Error loading configuration', 'error');
  }
}

// Save configuration
document.getElementById('save-config-btn').addEventListener('click', async () => {
  try {
    showLoading('Saving configuration...');

    // Parse JSON
    const newConfig = JSON.parse(configJsonEl.value);

    // Save config
    await window.electronAPI.writeConfig(newConfig);

    currentConfig = newConfig;

    hideLoading();
    setStatus('Configuration saved successfully', 'success');

    // Refresh server list if on that tab
    await renderServerList();
  } catch (error) {
    console.error('Error saving config:', error);
    hideLoading();
    setStatus('Error saving configuration: ' + error.message, 'error');
  }
});

// Reload configuration
document.getElementById('load-config-btn').addEventListener('click', loadConfig);

// Restart Claude Desktop
document.getElementById('restart-claude-btn').addEventListener('click', async () => {
  try {
    showLoading('Restarting Claude Desktop...');

    const result = await window.electronAPI.restartClaude();

    hideLoading();

    if (result.success) {
      setStatus('Claude Desktop restart initiated', 'success');
    } else {
      setStatus('Could not restart Claude Desktop automatically', 'warning');
    }
  } catch (error) {
    console.error('Error restarting Claude:', error);
    hideLoading();
    setStatus('Error restarting Claude Desktop', 'error');
  }
});

// Refresh button
document.getElementById('refresh-btn').addEventListener('click', async () => {
  try {
    showLoading('Refreshing...');
    await loadCurrentConfig();
    await renderServerList();
    hideLoading();
    setStatus('Refreshed successfully', 'success');
  } catch (error) {
    console.error('Error refreshing:', error);
    hideLoading();
    setStatus('Error refreshing', 'error');
  }
});

// Initialize on load
init();
