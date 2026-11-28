import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const countriesFilePath = path.join(repoRoot, 'src', 'app', 'countries.ts');
const outputPath = path.join(repoRoot, 'src', 'assets', 'data', 'users-snapshot.json');
const baseUrl = 'https://edominations.com/en/api/citizenship';
const retriesPerCountry = 2;
const requestDelayMs = 450;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractCountries(tsContent) {
  const marker = 'export const countries =';
  const markerIndex = tsContent.indexOf(marker);
  if (markerIndex === -1) {
    throw new Error('Could not find countries export in countries.ts');
  }

  const bracketStart = tsContent.indexOf('[', markerIndex);
  if (bracketStart === -1) {
    throw new Error('Could not find countries array start in countries.ts');
  }

  let depth = 0;
  let bracketEnd = -1;
  for (let i = bracketStart; i < tsContent.length; i += 1) {
    const char = tsContent[i];
    if (char === '[') {
      depth += 1;
    } else if (char === ']') {
      depth -= 1;
      if (depth === 0) {
        bracketEnd = i;
        break;
      }
    }
  }

  if (bracketEnd === -1) {
    throw new Error('Could not find countries array end in countries.ts');
  }

  const countriesJson = tsContent.slice(bracketStart, bracketEnd + 1);
  const countries = JSON.parse(countriesJson);
  if (!Array.isArray(countries) || countries.length === 0) {
    throw new Error('Parsed countries array is empty');
  }
  return countries;
}

async function fetchCountryUsers(country) {
  const url = `${baseUrl}/${country.id}`;
  let lastError;

  for (let attempt = 1; attempt <= retriesPerCountry; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { accept: 'application/json' }
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const usersMap = await response.json();
      const users = [];
      for (const key of Object.keys(usersMap)) {
        const user = usersMap[key];
        user.CountryID = country.id;
        user.CountryValue = country.value;
        user.CountryName = country.name;
        users.push(user);
      }
      return users;
    } catch (error) {
      lastError = error;
      if (attempt < retriesPerCountry) {
        await sleep(500 * attempt);
      }
    }
  }

  throw new Error(`Failed country ${country.id} (${country.name}): ${lastError?.message || 'unknown error'}`);
}

async function main() {
  const countriesSource = await readFile(countriesFilePath, 'utf8');
  const countries = extractCountries(countriesSource);
  const users = [];
  const failedCountries = [];

  console.log(`Sync started for ${countries.length} countries`);
  for (let index = 0; index < countries.length; index += 1) {
    const country = countries[index];
    try {
      const countryUsers = await fetchCountryUsers(country);
      users.push(...countryUsers);
      console.log(`[${index + 1}/${countries.length}] ${country.name}: ${countryUsers.length} users`);
    } catch (error) {
      console.error(`[${index + 1}/${countries.length}] ${country.name}: FAILED`);
      console.error(error.message);
      failedCountries.push({
        id: country.id,
        name: country.name,
        error: error.message
      });
    }
    await sleep(requestDelayMs);
  }

  if (failedCountries.length > 0) {
    throw new Error(`Sync failed for ${failedCountries.length} countries`);
  }

  const snapshot = {
    generatedAt: new Date().toISOString(),
    countriesTotal: countries.length,
    totalUsers: users.length,
    users
  };

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(snapshot), 'utf8');
  console.log(`Snapshot saved to ${outputPath}`);
  console.log(`Total users: ${users.length}`);
}

main().catch((error) => {
  console.error('Snapshot sync failed');
  console.error(error);
  process.exitCode = 1;
});
