# NexOs Filter Checker Discord Bot

A Discord.js v14 bot that integrates with the Nexos Filter Checker API to check if websites are blocked by the filter system.

## Features

- 🔍 Check if websites are blocked or allowed
- 🛡️ Secure API key management using environment variables
- 📊 Beautiful embed responses with color-coded status
- ⚡ Asynchronous command handling with timeout prevention
- 🚨 Comprehensive error handling

## Prerequisites

- Node.js 18.0 or higher
- npm or yarn
- Discord bot token from [Discord Developer Portal](https://discord.com/developers/applications)
- Nexos API key (provided in `.env.example`)

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mistakenservices-png/NexOs-filterchecker.git
   cd NexOs-filterchecker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create a `.env` file**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables**
   Edit the `.env` file and add your Discord token:
   ```env
   DISCORD_TOKEN=your_discord_bot_token_here
   NEXOS_API_KEY=gl_f65fc626102dd492fe0b13a42a830a4aefeb74a4d9c5bbe3
   ```

## Running the Bot

Start the bot in production:
```bash
npm start
```

Start the bot in development mode (with auto-reload):
```bash
npm run dev
```

## Usage

### `/checkfilter` Command

Check if a website is blocked by the Nexos filter system.

**Parameters:**
- `url` (required): The website URL to check (e.g., `example.com` or `https://example.com`)

**Examples:**
```
/checkfilter url: example.com
/checkfilter url: https://github.com
/checkfilter url: google.com
```

**Response:**

If the site is **blocked**:
- 🚫 Red embed with "Blocked" status
- Displays: Website URL, Status, Category, Confidence percentage

If the site is **allowed**:
- ✅ Green embed with "Allowed" status
- Displays: Website URL, Status, Category, Confidence percentage

## Project Structure

```
NexOs-filterchecker/
├── bot.js              # Main bot file (client initialization & command loading)
├── commands/
│   └── checkfilter.js  # Checkfilter slash command implementation
├── .env                # Environment variables (create from .env.example)
├── .env.example        # Example environment variables
├── .gitignore          # Git ignore file
├── package.json        # Project dependencies
└── README.md           # This file
```

## Security Considerations

✅ **Implemented Security Measures:**
- API key is stored in `.env` file and never hardcoded
- `.env` file is excluded from version control via `.gitignore`
- Bearer token authentication for API requests
- Input validation for URLs
- Error responses don't expose sensitive information

⚠️ **Best Practices:**
- Never commit the `.env` file to version control
- Rotate your Discord token if compromised
- Use strong, unique bot tokens
- Regularly review and update dependencies

## Error Handling

The bot gracefully handles various error scenarios:

- **Invalid URLs**: Returns a clean error embed with formatting guidance
- **Authentication Errors**: Notifies about invalid/expired API key
- **API Errors**: Returns status code and suggests retry
- **Service Unavailable**: Handles network timeouts and API downtime
- **Malformed Responses**: Catches and logs unexpected API responses

## Dependencies

- `discord.js` (v14.x) - Discord API wrapper
- `dotenv` (v16.x) - Environment variable management

## License

MIT License - See LICENSE file for details

## Support

For issues or questions, please open an issue on the [GitHub repository](https://github.com/mistakenservices-png/NexOs-filterchecker/issues).

## Author

Created by [mistakenservices-png](https://github.com/mistakenservices-png)
