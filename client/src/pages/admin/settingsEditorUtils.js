export function updateAtPath(source, path, value) {
  const [key, ...rest] = path;
  const copy = Array.isArray(source) ? [...source] : { ...source };
  if (!rest.length) {
    const updated = typeof value === 'function' ? value(copy[key]) : value;
    copy[key] = Array.isArray(updated) && updated.every((item) => item && typeof item === 'object' && 'order' in item)
      ? updated.map((item, index) => ({ ...item, order: index }))
      : updated;
  }
  else copy[key] = updateAtPath(source[key], rest, value);
  return copy;
}

export function moveAtPath(source, path, index, direction) {
  const target = path.reduce((value, key) => value[key], source);
  const destination = index + direction;
  if (destination < 0 || destination >= target.length) return source;
  const reordered = [...target];
  [reordered[index], reordered[destination]] = [reordered[destination], reordered[index]];
  return updateAtPath(source, path, reordered);
}
