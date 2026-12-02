import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { hashPassword, randomHex } from '../src/auth/crypto.js';
import { buildOtpAuthUri, generateTotpSecret } from '../src/auth/totp.js';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const next = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      args[key] = next;
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let username = args.username;
  let password = args.password;
  let secretPath = args.path;

  if (!username || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      username = username || (await rl.question('Admin username (default: admin): ')) || 'admin';
      password = password || (await rl.question('Admin password (min 8 chars): '));
      secretPath =
        secretPath ||
        (await rl.question('Hidden admin path (blank = auto-generated): ')) ||
        `x-admin-${randomHex(4)}`;
    } finally {
      rl.close();
    }
  } else {
    secretPath = secretPath || `x-admin-${randomHex(4)}`;
  }

  if (!password || password.length < 8) {
    console.error('Error: Admin password must be at least 8 characters.');
    process.exit(1);
  }

  const saltHex = randomHex(16);
  const passwordHash = await hashPassword(password, saltHex);
  const totpSecret = generateTotpSecret(20);
  const otpAuthUri = buildOtpAuthUri({
    secret: totpSecret,
    accountName: username,
    issuer: 'PacketHeroPortfolio'
  });

  const sql = `-- Generated locally by scripts/setup.mjs (DO NOT COMMIT)
INSERT INTO users (username, password_hash, password_salt, totp_secret, is_active)
VALUES ('${username.replace(/'/g, "''")}', '${passwordHash}', '${saltHex}', '${totpSecret}', 1)
ON CONFLICT(username) DO UPDATE SET
  password_hash = excluded.password_hash,
  password_salt = excluded.password_salt,
  totp_secret = excluded.totp_secret,
  is_active = 1;
`;

  const sqlPath = path.resolve('migrations/9999_local_admin.sql');
  await fs.writeFile(sqlPath, sql, 'utf8');

  if (args['write-dev-vars'] === 'true') {
    const devVars = [
      `ADMIN_SECRET_PATH=${secretPath}`,
      `JWT_SECRET=${randomHex(24)}`,
      `GAME_TOKEN_SECRET=${randomHex(24)}`,
      `VISIT_SALT=${randomHex(16)}`,
      ''
    ].join('\n');
    await fs.writeFile(path.resolve('.dev.vars'), devVars, 'utf8');
  }

  console.log('\n=== Packet Hero Admin Setup Complete ===');
  console.log(`Generated SQL: migrations/9999_local_admin.sql`);
  console.log(`Hidden Admin Path: /${secretPath}`);
  console.log(`TOTP Base32 Secret: ${totpSecret}`);
  console.log(`Authenticator URI:\n${otpAuthUri}\n`);
  console.log('Next steps:');
  console.log('  Local D1 : npx wrangler d1 execute DB --local --file=./migrations/9999_local_admin.sql');
  console.log('  Remote D1: npx wrangler d1 execute DB --remote --file=./migrations/9999_local_admin.sql');
}

main();
