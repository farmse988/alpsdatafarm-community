// Split the map into grid cells for tile caching.

export function getBboxGrid(bounds: any, gridSize = 2) {
  const west = bounds.getWest();
  const south = bounds.getSouth();
  const east = bounds.getEast();
  const north = bounds.getNorth();

  const xStep = (east - west) / gridSize;
  const yStep = (north - south) / gridSize;

  const boxes: number[][] = [];

  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      boxes.push([
        west + x * xStep,
        south + y * yStep,
        west + (x + 1) * xStep,
        south + (y + 1) * yStep,
      ]);
    }
  }

  return boxes;
}