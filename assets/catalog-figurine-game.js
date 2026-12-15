(() => {
  const game = document.querySelector('.figurine-game');
  const board = game.querySelector('.figurine-board');
  const pointsLayer = game.querySelector('.figurine-points');
  const thread = game.querySelector('.figurine-thread');
  const guide = game.querySelector('.figurine-guide');
  const status = game.querySelector('.figurine-status');
  const namespace = 'http://www.w3.org/2000/svg';

  // Each point has a separate label position so the numbers stay clear of the drawing.
  const points = [
    [148,30,143,16], [178,34,181,20], [214,46,219,32], [219,67,231,62],
    [199,86,214,90], [200,119,214,122], [198,153,211,155], [204,183,215,177],
    [236,205,250,202], [246,241,260,241], [252,280,266,279], [261,316,280,321],
    [243,326,243,342], [224,301,223,314], [209,270,198,271], [214,333,228,345],
    [222,378,236,380], [225,414,240,415], [207,431,211,446], [187,412,172,417],
    [178,359,163,369], [164,319,153,331], [143,303,143,317], [123,318,128,338],
    [104,358,112,370], [92,385,108,391], [81,405,84,420], [57,391,44,396],
    [68,352,53,353], [87,307,74,305], [102,263,89,261], [99,230,87,235],
    [73,204,59,209], [46,175,30,176], [43,153,28,147], [64,130,62,117],
    [86,148,95,138], [101,160,112,163], [111,121,99,119], [117,93,106,103],
    [92,79,76,80], [99,60,87,49], [123,46,119,32]
  ];

  const markers = points.map(([x, y, labelX, labelY], index) => {
    const marker = document.createElementNS(namespace, 'g');
    marker.setAttribute('class', 'figurine-point');
    const circle = document.createElementNS(namespace, 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', 2.8);
    const label = document.createElementNS(namespace, 'text');
    label.setAttribute('x', labelX);
    label.setAttribute('y', labelY);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('dominant-baseline', 'central');
    label.textContent = String(index + 1);
    marker.append(circle, label);
    return marker;
  });
  pointsLayer.append(...markers);

  let count = 0;
  let dragging = false;
  let previousPointer = null;

  function update() {
    const finished = count === points.length;
    for (const [index, marker] of markers.entries()) {
      marker.classList.toggle('is-done', index < count);
      marker.classList.toggle('is-next', index === count);
    }
    const segments = points.slice(0, count).map(([x, y], index) =>
      `${index ? 'L' : 'M'}${x} ${y}`);
    thread.setAttribute('d', segments.join(' ') + (finished ? ' Z' : ''));
    guide.setAttribute('d', '');
    game.classList.toggle('is-complete', finished);
    status.textContent = finished ? 'Готово! Контур собран.' : `Соединено ${count} из ${points.length}`;
  }

  function advance() {
    if (count >= points.length) return false;
    count++;
    update();
    return true;
  }

  function pointerPosition(event) {
    const matrix = board.getScreenCTM();
    if (!matrix) return null;
    const point = board.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(matrix.inverse());
  }

  function touchesPoint(position, previous, point) {
    if (!position || !point) return false;
    const [x, y] = point;
    const start = previous ?? position;
    const dx = position.x - start.x;
    const dy = position.y - start.y;
    const length = dx * dx + dy * dy;
    const fraction = length ? Math.max(0, Math.min(1, ((x - start.x) * dx + (y - start.y) * dy) / length)) : 0;
    return Math.hypot(start.x + fraction * dx - x, start.y + fraction * dy - y) <= 11;
  }

  board.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    const position = pointerPosition(event);
    const hitNext = touchesPoint(position, null, points[count]);
    dragging = hitNext || touchesPoint(position, null, points[count - 1]);
    if (!dragging) return;
    board.setPointerCapture(event.pointerId);
    previousPointer = position;
    if (hitNext) advance();
  });
  board.addEventListener('pointermove', event => {
    if (!dragging || count >= points.length) return;
    const position = pointerPosition(event);
    if (!position) return;
    if (touchesPoint(position, previousPointer, points[count])) advance();
    previousPointer = position;
    if (count < points.length) {
      const [x, y] = points[count - 1];
      guide.setAttribute('d', `M${x} ${y}L${position.x} ${position.y}`);
    }
  });
  board.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && touchesPoint(pointerPosition(event), null, points[count])) advance();
  });
  board.addEventListener('lostpointercapture', () => {
    dragging = false;
    previousPointer = null;
    guide.setAttribute('d', '');
  });

  board.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) advance();
  });
  update();
})();
