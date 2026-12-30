export function parseRoute(name) {
  const m = name.match(/^\d{8}T\d{4}Z_([a-z-]+)-to-([a-z-]+)_/);
  return m ? { fromRole: m[1], toRole: m[2] } : null;
}
export function edgeAllowed(edges, fromRole, toRole) {
  return edges.some(([a,b]) => a === fromRole && b === toRole);
}
