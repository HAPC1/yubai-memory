---
name: obsidian-api
description: Create/update Obsidian notes via HTTP API.
platforms: [linux, macos, windows]
---

# Obsidian Local REST API

Use this skill when the user wants to create, read, or update notes in Obsidian via HTTP API instead of direct filesystem operations.

## When to use

User explicitly requests HTTP API operations over direct file writes, or when working with Obsidian vaults where direct file access is not preferred or available.

## Prerequisites

- Obsidian **Local REST API** plugin must be installed and enabled in the target vault
- Plugin must be running and accessible on the configured port (default: 27123)
- Authentication token must be available
- Plugin must be configured to point to the correct vault path

## API Format

**Create/Update a note:**
```
POST http://127.0.0.1:27123/vault/{note_title}.md
Headers:
  Authorization: Bearer {token}
  Content-Type: text/markdown
Body: {markdown_content}
```

**List files in vault:**
```
GET http://127.0.0.1:27123/vault/
Headers:
  Authorization: Bearer {token}
```

**Read a note:**
```
GET http://127.0.0.1:27123/vault/{note_title}.md
Headers:
  Authorization: Bearer {token}
```

**Check API status:**
```
GET http://127.0.0.1:27123/
Headers:
  Authorization: Bearer {token}
```

## Common Commands

Create a note via curl:
```bash
curl -X POST "http://127.0.0.1:27123/vault/TestNote.md" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: text/markdown" \
  -d "# Test Note\nThis is a test."
```

List vault contents:
```bash
curl -s "http://127.0.0.1:27123/vault/" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Pitfalls

### Wrong vault configured
The API only operates on the vault it's configured to point to. If the Obsidian vault currently open is not the target vault, notes will not appear where expected.

**Symptoms:** API returns 204 (success) but file not found in expected path.

**Check:** Compare API file list (`GET /vault/`) with actual directory contents. If they don't match, the API is pointing to a different vault.

**Fix:** In Obsidian, open the correct vault, then go to Settings → Community Plugins → Obsidian Local REST API and configure the vault path, or simply open the target vault in Obsidian (plugin operates on currently open vault).

### Chinese filenames in URL
Direct Chinese characters in URLs may cause encoding issues with some HTTP clients.

**Fix:** Use URL-encoded Chinese characters, or use English filenames when creating notes via API.

### Connection refused
If curl returns `Connection refused`, the API service is not running.

**Check:**
1. Plugin is enabled in Obsidian
2. Plugin is actually running (may need to restart Obsidian after enabling)
3. Port is correct (default 27123)

### Different token for different vaults
Each vault configuration may have a different authentication token. Reuse the token only for the same vault configuration.

## Debugging

1. **Verify API is running:**
   ```bash
   curl -v "http://127.0.0.1:27123/" -H "Authorization: Bearer YOUR_TOKEN"
   ```

2. **Check which vault API is operating on:**
   ```bash
   curl -s "http://127.0.0.1:27123/vault/" -H "Authorization: Bearer YOUR_TOKEN"
   ```
   Compare output with actual directory to confirm vault match.

3. **Test file creation with verbose output:**
   ```bash
   curl -v -X POST "http://127.0.0.1:27123/vault/Test.md" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: text/markdown" \
     -d "Test content"
   ```

## Related skills

- `obsidian` — For direct filesystem operations on Obsidian vaults (write_file, read_file, etc.)