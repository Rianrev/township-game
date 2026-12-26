// decoration: props = task 13 models, green = task 09 models, clear = no random tufts here
module.exports = (N) => { const props = [], green = [], P = (...a) => props.push(a), G = (...a) => green.push(a);
 const gx = N === 8 ? 0.6 : 0.6, gz = 7.8; // village garden on the coop's first place
 P('well', gx, gz, 0); for (const [x, z, r] of [[-1.7, 0, 90], [1.7, 0, -90]]) P('bench', gx + x, gz + z, r); P('lamp_post', gx - 1.9, gz - 2.2, 0); P('lamp_post', gx + 1.9, gz + 2.2, 0);
 for (let a = 0; a < 8; a++) G('flowers', gx + Math.cos(a * Math.PI / 4 + .4) * 1.05, gz + Math.sin(a * Math.PI / 4 + .4) * 1.05, a * 50, 1.2);
 for (const [x, z] of [[-1.9, 2.3], [1.9, -2.3]]) G('bush_1', gx + x, gz + z, 0, 0.9); P('planter', gx, gz - 2.4, 0); P('planter', gx, gz + 2.4, 0);
 // orchard where the cheese factory stood
 const X = N === 8 ? [25.6, 28.2, 30.8] : [27.6, 30.6, 33.6], Z = N === 8 ? [-8.6, -5.6, -2.6, 0.4] : [-8.4, -5.0, -1.6, 1.8, 5.2]; X.forEach((x, i) => Z.forEach((z, k) => G('tree_3', x, z, i * 70 + k * 40, 0.86)));
 G('hay', X[0] - 2.2, Z[0] + 0.4, 20, 1); G('hay', X[0] - 2.0, Z[0] + 1.7, 70, 1); P('cart', X[0] - 2.4, Z[0] + (N === 8 ? 3.2 : 4.4), 30);
 // vegetable garden and flower meadow in the south
 const vz = N === 8 ? 22.4 : 23.6, vx = N === 8 ? -13 : -13; for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) P('garden_bed', vx + i * 2.3, vz + k * 1.6, 0); P('well', vx + 12, vz + 0.8, 0);
 const F = N === 8 ? [22, 30, 23.0, 25.0] : [0.6, 4.8, 21.4, 26.6]; let n = 0; for (let x = F[0]; x <= F[1]; x += 0.62) for (let z = F[2]; z <= F[3]; z += 0.62) G('flowers', x + (n++ % 2) * 0.35, z + (n % 3) * 0.15, n * 47, 1.45);
 // lamps, pots and benches along the paths
 for (const [x, z] of N === 8 ? [[3.6, 11.6], [15.2, 8.4], [-2.6, 21.6], [16.6, 21.0]] : [[3.2, 13.6], [12.6, 9.2], [16.8, 13.2], [-2.6, 22.0], [16.8, 21.4]]) P('lamp_post', x, z, 0);
 if (N === 9) { for (let i = 0; i < 4; i++) G('flowers', 8.2 + i * 1.1, 7.4, i * 60, 1.3), G('flowers', 8.2 + i * 1.1, 5.4, i * 80, 1.3); P('bench', 9.9, 6.4, 0); G('tree_2', 13.2, 6.4, 0, 0.7); G('bush_2', 7.4, 8.6, 0, 0.9); }

 return { props, green, clear: [[gx - 2.4, gx + 2.4, gz - 2.8, gz + 2.8], [X[0] - 3, X.at(-1) + 1.4, Z[0] - 1.4, Z.at(-1) + 1.4], [vx - 1.4, vx + 13.4, vz - 1, vz + 2.6]] }; };
