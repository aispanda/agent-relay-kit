/**
 * Drive inbox to targeted webhook router.
 * Script Properties: INBOX_FOLDER_ID, ROUTES_JSON, plus per-route URL/secret properties.
 * ROUTES_JSON example: {"third-perspective":{"urlProperty":"TP_URL","secretProperty":"TP_SECRET"}}
 */
function routeInbox() {
  const props = PropertiesService.getScriptProperties();
  const inboxId = props.getProperty('INBOX_FOLDER_ID');
  const routes = JSON.parse(props.getProperty('ROUTES_JSON') || '{}');
  const seen = JSON.parse(props.getProperty('SEEN_FILE_IDS') || '[]');
  const seenSet = new Set(seen);
  const files = DriveApp.getFolderById(inboxId).getFiles();
  while (files.hasNext()) {
    const file = files.next();
    const id = file.getId();
    if (seenSet.has(id)) continue;
    const route = parseRoute_(file.getName());
    if (!route || !routes[route.toRole]) continue;
    const cfg = routes[route.toRole];
    const url = props.getProperty(cfg.urlProperty);
    const secret = props.getProperty(cfg.secretProperty);
    if (!url || !secret) throw new Error('Missing route properties for ' + route.toRole);
    const payload = JSON.stringify({ fileId: id, name: file.getName(), createdTime: file.getDateCreated().toISOString(), fromRole: route.fromRole, toRole: route.toRole });
    const signature = Utilities.computeHmacSha256Signature(payload, secret)
      .map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
    const response = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', payload,
      headers: { 'X-Agent-Relay-Signature-256': 'sha256=' + signature }, muteHttpExceptions: true });
    if (response.getResponseCode() >= 200 && response.getResponseCode() < 300) {
      seen.push(id); seenSet.add(id);
    }
  }
  props.setProperty('SEEN_FILE_IDS', JSON.stringify(seen.slice(-1000)));
}
function parseRoute_(name) {
  const m = name.match(/^\d{8}T\d{4}Z_([a-z-]+)-to-([a-z-]+)_/);
  return m ? { fromRole: m[1], toRole: m[2] } : null;
}
