# MCP Installer

An Electron-based desktop application for managing Model Context Protocol (MCP) servers and configuring Claude Desktop.

## Features

- Visual interface for managing MCP servers
- Easy installation and configuration of popular MCP servers
- Direct editing of Claude Desktop configuration file
- Support for custom MCP server configurations
- Cross-platform support (Windows, macOS, Linux)

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Claude Desktop installed on your system

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd mcp-installer
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Development Mode

Run the application in development mode with DevTools enabled:

```bash
npm run dev
```

### Production Mode

Run the application in production mode:

```bash
npm start
```

### Building

Build the application for your platform:

```bash
# Build for all platforms
npm run build

# Build for specific platform
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

The built applications will be in the `dist` directory.

## Application Structure

```
mcp-installer/
├── src/
│   ├── main.js              # Electron main process
│   ├── preload.js           # Preload script for secure IPC
│   └── renderer/
│       ├── index.html       # Main UI
│       ├── styles.css       # Styles
│       └── renderer.js      # Renderer process logic
├── assets/
│   └── icon.png             # Application icon
├── package.json
└── README.md
```

## Configuration

The application manages the Claude Desktop configuration file located at:

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%/Claude/claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

## Popular MCP Servers

The application comes pre-configured with popular MCP servers:

### Filesystem Server
- **Package**: `@modelcontextprotocol/server-filesystem`
- **Description**: Provides file system access for reading and writing files
- **Usage**: Configure the allowed directory path

### GitHub Server
- **Package**: `@modelcontextprotocol/server-github`
- **Description**: GitHub integration for repository management
- **Usage**: Requires a GitHub token in environment variables

### Git Server
- **Package**: `@modelcontextprotocol/server-git`
- **Description**: Git operations support
- **Usage**: Works with local git repositories

### PostgreSQL Server
- **Package**: `@modelcontextprotocol/server-postgres`
- **Description**: PostgreSQL database access
- **Usage**: Requires database connection string

### SQLite Server
- **Package**: `@modelcontextprotocol/server-sqlite`
- **Description**: SQLite database access
- **Usage**: Requires path to SQLite database file

## Adding Custom Servers

1. Navigate to the "MCP Servers" tab
2. Scroll to "Add Custom MCP Server" section
3. Fill in the server details:
   - **Server Name**: Unique identifier for your server
   - **Command**: The command to run (e.g., `node`, `python`, `npx`)
   - **Arguments**: Comma-separated list of arguments
   - **Environment Variables**: JSON object with environment variables
4. Click "Add Server"

Example custom server configuration:
```json
{
  "name": "my-custom-server",
  "command": "node",
  "args": ["/path/to/server.js", "--port", "3000"],
  "env": {
    "API_KEY": "your-api-key",
    "DEBUG": "true"
  }
}
```

## Configuration File Format

The Claude Desktop configuration file uses the following format:

```json
{
  "mcpServers": {
    "server-name": {
      "command": "command-to-run",
      "args": ["arg1", "arg2"],
      "env": {
        "ENV_VAR": "value"
      }
    }
  }
}
```

## Troubleshooting

### Configuration not taking effect

After making changes to the MCP server configuration, you need to restart Claude Desktop:
1. Navigate to the "Configuration" tab
2. Click "Restart Claude Desktop" button
3. Or manually quit and restart Claude Desktop

### Permission errors

If you encounter permission errors when accessing the configuration file:
- **macOS/Linux**: Ensure the application has necessary file system permissions
- **Windows**: Run the application as administrator if needed

### MCP server not working

1. Verify the server is correctly configured in the configuration file
2. Check that all required environment variables are set
3. Ensure any required packages are installed
4. Check Claude Desktop logs for error messages

## Development

### Project Structure

- `src/main.js`: Main Electron process, handles IPC and system operations
- `src/preload.js`: Secure bridge between main and renderer processes
- `src/renderer/`: Frontend UI code
  - `index.html`: HTML structure
  - `styles.css`: Styling
  - `renderer.js`: UI logic and interactions

### IPC Communication

The application uses Electron's IPC for secure communication:

**Available APIs** (exposed via `window.electronAPI`):
- `readConfig()`: Read Claude Desktop configuration
- `writeConfig(config)`: Write Claude Desktop configuration
- `getConfigPath()`: Get configuration file path
- `installNpmPackage(packageName)`: Install NPM package globally
- `checkPackageInstalled(packageName)`: Check if package is installed
- `getInstalledPackages()`: Get list of installed packages
- `selectDirectory()`: Open directory selection dialog
- `restartClaude()`: Restart Claude Desktop application

## Security

- Context isolation is enabled
- Node integration is disabled in renderer process
- All Node.js APIs are exposed through a secure preload script
- IPC communication uses `contextBridge` for security

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open an issue on the GitHub repository.

## Acknowledgments

- Built with Electron
- Designed for use with Claude Desktop
- Supports the Model Context Protocol (MCP) standard
