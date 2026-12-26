function drawLift(g, data, view) {
  // Port of drawLift() from "Bumps and Boundaries" by Subrahmanyam Gorthi, IIT Tirupati.
  // MIT license and changes in GORTHI-LICENSE.txt.
  const TAU = Math.PI * 2, R = 2.65, Z_TOP = 6.3;
  const overhead = view.top;
  const CX = 1134, CY = 645 - 210 * overhead;
  const K = 100 + (278 / R - 100) * overhead;            // floor centre, px per x/y unit
  const clamp = v => Math.max(0, Math.min(1, +v || 0));
  const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rise = clamp(view.rise), cut = clamp(view.cut);
  const trace = clamp(view.trace), side = clamp(view.side);

  // Fitted plane w.(x, y, z) + b = 0, written as z = c0 + gx*x + gy*y.
  const [wx, wy, wz] = data.w, b = data.lifted.b;
  const hasPlane = Math.abs(wz) > 1e-9;
  const c0 = hasPlane ? -b / wz : 0;
  const gx = hasPlane ? -wx / wz : 0, gy = hasPlane ? -wy / wz : 0;
  const planeZ = (x, y) => c0 + gx * x + gy * y;

  // The source's 0.55*sin(0.42) floor foreshortening is a true orthographic
  // elevation of asin(0.55*sin(0.42)). Q is the display stretch of the z axis.
  const EL = Math.asin(0.55 * Math.sin(0.42));
  const Q = 70 / (K * Math.cos(EL));             // 70 px per z unit in the normal view

  // Edge-on: zero elevation, looking along the sheet's level direction.
  // Turn to the nearer of the two such azimuths.
  const angle = Math.atan2(Math.sin(view.angle),Math.cos(view.angle));
  let turn = 0;
  if (hasPlane && Math.hypot(gx, gy) > 1e-9) {
    turn = Math.atan2(-gy, gx) - angle;
    turn -= Math.PI * Math.round(turn / Math.PI);
  }
  const az = (angle + side * turn) * (1 - overhead);
  const el = EL * (1 - side) * (1 - overhead) + Math.PI/2 * overhead;
  const ca = Math.cos(az), sa = Math.sin(az);
  const ce = Math.cos(el), se = Math.sin(el);
  const extent = R*K*(Math.abs(ca)+Math.abs(sa))*se;
  // Fit the turning view between the equation and the controls.
  const maxHeight = Math.max(...data.train.map(({x,y}) =>
    K*((x*sa+y*ca)*se+Q*(x*x+y*y)*ce)));
  const sheetY = [-R,R].flatMap(x=>[-R,R].map(y=>K*((x*sa+y*ca)*se+Q*planeZ(x,y)*ce)));
  const height = Math.max(extent,maxHeight,...sheetY);
  const fit = Math.min(1,590/(extent+height));
  const floorY = Math.min(744-extent*fit,Math.max(148+height*fit,CY));

  // Larger d is farther away and, on the floor, higher on screen.
  const proj = (x, y, z) => {
    const d = x * sa + y * ca;
    return { x: CX + fit * K * (x * ca - y * sa), y: floorY - fit * K * (d * se + Q * z * ce), d };
  };

  g.save();
  const base = g.globalAlpha;
  const alpha = a => { g.globalAlpha = base * a; };
  const path = (pts, close) => {
    g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y));
    if (close) g.closePath();
  };
  const line = (p, q) => { path([p, q], false); g.stroke(); };
  const corners = [[-R, -R], [R, -R], [R, R], [-R, R]];

  g.setLineDash([]);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.textBaseline = "middle";
  g.font = '25px "Fira Sans", sans-serif';

  // Floor square and its two axis guides.
  path(corners.map(c => proj(c[0], c[1], 0)), true);
  g.fillStyle = "#18181d";
  g.fill();
  g.strokeStyle = "#BFBECE";
  g.lineWidth = 1.5;
  alpha(0.65);
  g.stroke();
  g.lineWidth = 1;
  alpha(0.3);
  line(proj(-R, 0, 0), proj(R, 0, 0));
  line(proj(0, -R, 0), proj(0, R, 0));

  // Single height axis at the leftmost corner. It fades briefly while the
  // leftmost corner changes, so dragging never makes it jump.
  const ranked = corners
    .map(c => ({ c, s: c[0] * ca - c[1] * sa }))
    .sort((p, q) => p.s - q.s);
  const [ax, ay] = ranked[0].c;
  const axisAlpha = smooth((proj(ax,ay,Z_TOP).y-130)/28) * (1-smooth(overhead*6)) * smooth((ranked[1].s - ranked[0].s) / (0.3 * R));
  if (axisAlpha > 0) {
    const top = proj(ax, ay, Z_TOP);
    g.strokeStyle = g.fillStyle = "#BFBECE";
    g.lineWidth = 1.5;
    alpha(0.85 * axisAlpha);
    line(proj(ax, ay, 0), top);
    g.textAlign = "right";
    for (const z of [0, 2, 4, 6]) {
      const p = proj(ax, ay, z);
      alpha(0.85 * axisAlpha);
      line(p, { x: p.x - 7, y: p.y });
      alpha(axisAlpha);
      g.fillText(String(z), p.x - 13, p.y);
    }
    g.textAlign = "center";
    g.fillStyle = "#ffd54a";
    g.font = "italic 30px Georgia, serif";
    g.fillText("z", top.x, top.y - 14);
  }

  // Lifted points, z = rise * (x^2 + y^2).
  const pts = data.train.map((u, i) => {
    const z = rise * (u.x * u.x + u.y * u.y), p = proj(u.x, u.y, z);
    return { x: p.x, y: p.y, d: p.d, i, u, above: z >= planeZ(u.x, u.y) };
  });

  const marker = p => {
    alpha(1);
    g.lineWidth = 2.5;
    g.strokeStyle = "#0b0b0e";
    g.beginPath();
    if (p.u.t > 0) {                             // +1: outer blue circle
      g.fillStyle = "#80bfff";
      g.arc(p.x, p.y, 9.5, 0, TAU);
    } else {                                     // -1: inner amber square
      g.fillStyle = "#f5bc60";
      g.rect(p.x - 8.5, p.y - 8.5, 17, 17);
    }
    g.fill();
    g.stroke();
  };

  const sheet = () => {
    path(corners.map(c => proj(c[0], c[1], planeZ(c[0], c[1]))), true);
    g.fillStyle = g.strokeStyle = "#cfd6e2";
    alpha(0.2 * cut * (1-overhead));
    g.fill();
    g.lineWidth = 1.5 + side;                    // stays visible as a line when edge-on
    alpha((0.7 + 0.25 * side) * cut * (1-overhead));
    g.stroke();
  };

  // Intersection of the sheet with z = x^2 + y^2, swept out by trace.
  const ring = () => {
    const mx = -wx / (2 * wz), my = -wy / (2 * wz);
    const r2 = mx * mx + my * my - b / wz;
    if (r2 <= 0) return;
    const r = Math.sqrt(r2), n = Math.max(2, Math.ceil(144 * trace)), arc = [];
    for (let i = 0; i <= n; i++) {
      const t = TAU * trace * i / n;
      const x = mx + r * Math.cos(t), y = my + r * Math.sin(t);
      arc.push(proj(x, y, planeZ(x, y)));
    }
    path(arc, trace === 1);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 4;
    alpha(1);
    g.stroke();
  };

  // Far to near. The sheet goes between the points behind it and those in front.
  const order = pts.slice().sort((p, q) => q.d - p.d);
  if (hasPlane && (cut > 0 || trace > 0)) {
    const cameraAbove = se + Q * ce * (gx * sa + gy * ca) >= 0;
    order.filter(p => p.above !== cameraAbove).forEach(marker);
    if (cut > 0) sheet();
    if (trace > 0) ring();
    order.filter(p => p.above === cameraAbove).forEach(marker);
  } else {
    order.forEach(marker);
  }

  // Hovered point: dashed drop to its floor position, then a thin white rim.
  const hot = pts[view.hot];
  if (hot) {
    g.strokeStyle = "#ffffff";
    g.lineWidth = 1.5;
    alpha(0.6);
    g.setLineDash([5, 6]);
    line(hot, proj(hot.u.x, hot.u.y, 0));
    g.setLineDash([]);
    marker(hot);
    alpha(1);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 1.75;
    g.beginPath();
    g.arc(hot.x, hot.y, 16, 0, TAU);
    g.stroke();
  }

  g.restore();
  return pts.map(p => ({ x: p.x, y: p.y }));     // training order, for hit testing
}
