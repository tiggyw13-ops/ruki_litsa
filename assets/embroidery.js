const RukiEmbroidery = (() => {
  function create() {
    const blue = '#084898';
    const red = '#A52A2A';
    const orange = '#EC6F22';
    const load = file => {
      const image = new Image();
      image.src = './textures/' + file + '.png';
      return image;
    };
    const fibers = {
      [blue]: load('blue-embroidery-thread'),
      [red]: load('red-embroidery-thread'),
      [orange]: load('orange-embroidery-thread')
    };
    function thread(ctx, x, y, dx, dy, color, thickness) {
      const image = fibers[color];
      const length = Math.hypot(dx, dy);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.fillStyle = '#24181026';
      ctx.beginPath();
      ctx.roundRect(-thickness * .22, -thickness * .33, length + thickness * .44, thickness * .96, thickness * .45);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-thickness * .19, -thickness / 2, length + thickness * .38, thickness, thickness / 2);
      if (image.naturalWidth) {
        ctx.clip();
        const cropTop = image.naturalHeight * .41;
        const cropHeight = image.naturalHeight * .23;
        if (color === blue) ctx.filter = "hue-rotate(-13deg) saturate(.86) brightness(1.06)";
        ctx.drawImage(image, 0, cropTop, image.naturalWidth, cropHeight,
          -thickness * .2, -thickness * .55, length + thickness * .4, thickness * 1.1);
      } else {
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.restore();
    }
    const ornament = [orange, red, blue, blue, red, orange];
    const diamond = [
      [2,0,0,2], [0,2,2,4], [2,4,4,2], [4,2,2,0],
      [2,0,2,1], [2,3,2,4], [0,2,1,2], [3,2,4,2]
    ];
    const star = [
      [2,2,2,0], [2,2,4,0], [2,2,4,2], [2,2,4,4],
      [2,2,2,4], [2,2,0,4], [2,2,0,2], [2,2,0,0]
    ];
    function row(width, y, step, left) {
      const stitches = [];
      for (let motif = 0; left <= width; motif++, left += step * 5) {
        const shape = motif % 2 === 0 ? diamond : star;
        const color = ornament[motif % ornament.length];
        for (const [x, dy, endX, endY] of shape) {
          stitches.push([left + x * step, y + dy * step,
            (endX - x) * step, (endY - dy) * step, color]);
        }
      }
      return stitches;
    }
    return { blue, fibers, thread, row };
  }
  return { create };
})();
