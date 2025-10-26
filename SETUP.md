# Setup Guide

Quick start guide for the MCP Installer application.

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

This will install:
- Electron (v28.0.0)
- electron-builder (v24.9.1)

### 2. Run the Application

**Development mode** (with DevTools):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

### 3. Using the Application

#### Tab 1: MCP Servers

This is where you manage your MCP servers:

1. **View popular MCP servers** - Pre-configured popular servers are displayed as cards
2. **Add to Config** - Click to add a server to your Claude Desktop configuration
3. **Remove** - Remove a configured server from your setup
4. **Add Custom Server** - Scroll down to add your own custom MCP server

#### Tab 2: Configuration

Direct access to your Claude Desktop configuration:

1. **View config location** - See where your config file is stored
2. **Edit JSON** - Manually edit the configuration file
3. **Save/Reload** - Save changes or reload from disk
4. **Restart Claude** - Restart Claude Desktop to apply changes

#### Tab 3: About

Information about the application and MCP servers.

## Configuration File Location

The application automatically detects your configuration file:

| Platform | Path |
|----------|------|
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |
| Linux | `~/.config/Claude/claude_desktop_config.json` |

## Adding Your First MCP Server

### Example: Filesystem Server

1. Go to the "MCP Servers" tab
2. Find the "filesystem" server card
3. Click "Add to Config"
4. Go to the "Configuration" tab
5. Edit the args to specify your allowed directory:
   ```json
   {
     "mcpServers": {
       "filesystem": {
         "command": "npx",
         "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/yourname/Documents"]
       }
     }
   }
   ```
6. Click "Save Configuration"
7. Click "Restart Claude Desktop"

### Example: GitHub Server

1. Get a GitHub personal access token from https://github.com/settings/tokens
2. Go to the "MCP Servers" tab
3. Find the "github" server card
4. Click "Add to Config"
5. Go to the "Configuration" tab
6. Edit the env to add your token:
   ```json
   {
     "mcpServers": {
       "github": {
         "command": "npx",
         "args": ["-y", "@modelcontextprotocol/server-github"],
         "env": {
           "GITHUB_TOKEN": "ghp_your_token_here"
         }
       }
     }
   }
   ```
7. Click "Save Configuration"
8. Click "Restart Claude Desktop"

## Building for Distribution

### Build for your platform

```bash
npm run build
```

### Build for specific platform

```bash
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

Built applications will be in the `dist/` directory.

## Common Issues

### Issue: Config file not found

**Solution**: The config directory may not exist. The application will create it automatically when you save a configuration.

### Issue: Changes not taking effect

**Solution**: Always restart Claude Desktop after making configuration changes. Use the "Restart Claude Desktop" button in the Configuration tab.

### Issue: npm install fails

**Solution**: Make sure you have Node.js v16 or higher installed:
```bash
node --version
```

### Issue: Application won't start

**Solution**: Check that all dependencies are installed:
```bash
npm install
```

Then try running in development mode to see errors:
```bash
npm run dev
```

## Development Tips

### Enable DevTools

DevTools are automatically enabled when running in development mode:
```bash
npm run dev
```

### Debugging

1. Open DevTools (automatically open in dev mode)
2. Check the Console for JavaScript errors
3. Check the Network tab for failed requests
4. Use console.log() for debugging

### Making Changes

1. Edit files in `src/`
2. For main process changes (src/main.js), restart the app
3. For renderer changes (src/renderer/*), refresh the window (Cmd/Ctrl+R)

## Next Steps

1. Explore the popular MCP servers in the UI
2. Add a server to your configuration
3. Try creating a custom server configuration
4. Build the application for distribution

## Resources

- [MCP Documentation](https://modelcontextprotocol.io/)
- [Claude Desktop](https://claude.ai/)
- [Electron Documentation](https://www.electronjs.org/docs/latest/)

## Getting Help

If you encounter issues:
1. Check this setup guide
2. Review the README.md
3. Check the GitHub issues
4. Open a new issue with details about your problem
