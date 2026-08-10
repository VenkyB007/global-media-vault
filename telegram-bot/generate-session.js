/**
 * Telegram session string generator.
 * Run: node telegram-bot/generate-session.js
 * 
 * This will:
 * 1. Read your API ID and API Hash from data/settings.json
 * 2. Ask for your phone number
 * 3. Send a login code to your Telegram
 * 4. Ask for the code (and 2FA password if enabled)
 * 5. Save the session string to data/settings.json
 */
const readline = require('node:readline');
const { TelegramClient } = require('telegram');
const { StringSession } = require('telegram/sessions');
const { getTelegramConfig, saveTelegramConfig } = require('./config');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  console.log('==============================================');
  console.log('  Telegram Session String Generator');
  console.log('==============================================\n');

  const config = getTelegramConfig();

  if (!config.apiId || !config.apiHash) {
    console.error('ERROR: API ID and API Hash are not configured.');
    console.error('Set them in the Cinewave admin panel first:');
    console.error('  Admin → Telegram movie bot → API ID / API Hash');
    console.error('Or set environment variables: TELEGRAM_API_ID and TELEGRAM_API_HASH');
    process.exit(1);
  }

  console.log(`Using API ID: ${config.apiId}`);
  console.log(`Using API Hash: ${config.apiHash ? '••••••••' : '(missing)'}`);
  console.log('');

  const phone = await ask('Enter your phone number (with country code, e.g. +919876543210): ');
  if (!phone.trim()) {
    console.error('ERROR: Phone number is required.');
    process.exit(1);
  }

  console.log('\nConnecting to Telegram...');
  const client = new TelegramClient(
    new StringSession(''),
    config.apiId,
    config.apiHash,
    {
      connectionRetries: 5,
      deviceModel: 'Cinewave Bot',
      appVersion: '1.0.0',
      systemVersion: 'Windows 11',
    },
  );

  try {
    await client.connect();
    console.log('Connected! Requesting login code...\n');

    await client.start({
      phoneNumber: phone.trim(),
      password: async () => {
        const pass = await ask('Two-factor authentication is enabled. Enter your password: ');
        return pass;
      },
      phoneCode: async () => {
        const code = await ask('Enter the code you received on Telegram: ');
        return code;
      },
      onError: (err) => {
        console.error('\nAuth error:', err.message);
        return true; // stop on error
      },
    });

    const me = await client.getMe();
    const sessionString = client.session.save();

    console.log('\n==============================================');
    console.log('  Login successful!');
    console.log(`  Logged in as: ${me.firstName || ''} ${me.lastName || ''} (@${me.username || 'no-username'})`);
    console.log('==============================================\n');

    // Save the session string to settings
    saveTelegramConfig({ session: sessionString, phone: phone.trim() });
    console.log('✅ Session string saved to data/settings.json');
    console.log('   You can now use the Cinewave Telegram bot.\n');

    // Also print it so the user can copy it if needed
    console.log('Your session string (keep this secret!):');
    console.log(sessionString);
    console.log('');

    await client.disconnect();
  } catch (err) {
    console.error('\nERROR:', err.message || err);
    console.error('\nIf the code expired, run this script again.');
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();