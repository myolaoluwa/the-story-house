# Cover studies film

The three concept jackets, poster and 12-second silent film were produced locally in WebGL. No external artwork, audio or footage is used. The type and patterns are drawn on canvas textures and wrapped around independent 3D hardbacks. A moving camera follows the books around a shared axis.

To render another version, save this script at test-results/media/render.cjs. With the project dependencies and Edge installed, run `npm install --prefix test-results/media --no-audit --no-fund three@0.188.0 @ffmpeg-installer/ffmpeg@1.1.0` and then `node test-results/media/render.cjs` from the repository root. This overwrites the study images and film in public. Save any approved replacements before rendering. Grain varies per render.

```js
const { chromium } = require("@playwright/test"),
  fs = require("node:fs"),
  { spawn } = require("node:child_process"),
  { once } = require("node:events"),
  path = require("node:path");
(async () => {
  const b = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader", "--allow-file-access-from-files"],
  });
  try {
    const p = await b.newPage();
    fs.writeFileSync(path.join(__dirname, "movie.html"), "<body></body>");
    await p.goto(
      require("node:url").pathToFileURL(path.join(__dirname, "movie.html"))
        .href,
    );
    await p.evaluate(async () => {
      const T = await import("./node_modules/three/build/three.module.js"),
        r = new T.WebGLRenderer({
          antialias: true,
          preserveDrawingBuffer: true,
        });
      r.setSize(1280, 720);
      const s = new T.Scene(),
        camera = new T.PerspectiveCamera(32, 16 / 9, 0.1, 100);
      s.background = new T.Color("#111524");
      s.add(new T.HemisphereLight(0xfff7ef, 0x989ab8, 1.8));
      const light = new T.DirectionalLight(0xfff0db, 2.2);
      light.position.set(-4, 7, 4);
      s.add(light);
      function box(parent, x, y, z, w, h, d, color) {
        const o = new T.Mesh(
          new T.BoxGeometry(w, h, d),
          new T.MeshStandardMaterial({ color }),
        );
        o.position.set(x, y, z);
        parent.add(o);
        return o;
      }
      window.covers = [];
      const books = ["#17354a", "#ffbb44", "#9a3532"].map((base, i) => {
        const c = document.createElement("canvas");
        c.width = 720;
        c.height = 1080;
        const g = c.getContext("2d");
        g.fillStyle = base;
        g.fillRect(0, 0, 720, 1080);
        const ink = ["#ffecca", "#172238", "#fff2cf"][i];
        g.fillStyle = ink;
        g.textAlign = "center";
        g.font = "24px Arial";
        g.fillText("T H E   S T O R Y   H O U S E", 360, 85);
        g.font = i === 1 ? "bold 112px Arial" : "108px Georgia";
        g.fillText(["Saltwater", "GOLDEN", "Ember"][i], 360, 248);
        g.fillText(["Letters", "HOUR", "& Ash"][i], 360, 356);
        g.save();
        g.translate(360, 691);
        g.fillStyle = ["#ff8c48", "#fff4d1", "#ed9e51"][i];
        g.beginPath();
        g.arc(0, 0, 228, 0, 7);
        g.fill();
        for (let k = 0; k < 48; k++) {
          g.beginPath();
          g.strokeStyle = ink;
          g.lineWidth = 2.3;
          if (i === 0) {
            g.moveTo(-440, -38 + k * 8);
            g.bezierCurveTo(
              -70,
              150 + k * 4,
              40,
              -240 + k * 14,
              440,
              -75 + k * 11,
            );
          }
          if (i === 1) {
            g.strokeStyle = base;
            g.lineWidth = 4;
            g.moveTo(0, -245);
            g.lineTo(-270 + 11.5 * k, 245);
          }
          if (i === 2) {
            g.rotate(Math.PI / 24);
            g.ellipse(0, 115, 34, 137, 0.43, 0, 7);
          }
          g.stroke();
        }
        g.restore();
        g.fillStyle = ink;
        g.font = "21px Arial";
        g.fillText("C O V E R    S T U D Y     /     0" + (i + 1), 360, 1020);
        for (let j = 0; j < 90000; j++) {
          g.fillStyle = j % 2 ? "#fff1" : "#0001";
          g.fillRect(Math.random() * 720, Math.random() * 1080, 1.5, 1.5);
        }
        window.covers.push(c.toDataURL("image/webp", 0.9));
        const tex = new T.CanvasTexture(c);
        tex.colorSpace = T.SRGBColorSpace;
        tex.anisotropy = 8;
        const book = new T.Group();
        s.add(book);
        box(book, 0, 0, 0, 1.95, 2.92, 0.32, "#efe1c8");
        box(book, 0, 0, -0.18, 2, 3, 0.05, base);
        box(book, -0.98, 0, 0, 0.07, 3, 0.39, base);
        box(book, 0, 0, 0.18, 2, 3, 0.05, base);
        const cover = new T.Mesh(
          new T.PlaneGeometry(2, 3),
          new T.MeshStandardMaterial({ map: tex }),
        );
        cover.position.z = 0.207;
        book.add(cover);
        return book;
      });
      window.frame = (n) => {
        const time = n / 24,
          angle = (time * Math.PI) / 6;
        books.forEach((o, i) => {
          const a = angle + ((i - 1) * Math.PI * 2) / 3;
          const shift = (1 - Math.cos(angle)) / 2;
          o.position.set(
            (i - 1) * 2.54 * (1 - shift) + Math.sin(a) * 2.85 * shift,
            0.15 * Math.sin(2 * a),
            Math.cos(a) * shift * 1.5,
          );
          o.rotation.set(
            -0.08 + 0.13 * Math.sin(a),
            -0.28 * Math.sin(a) - 0.16 + 0.25 * Math.sin(angle * 2),
            -0.05 * Math.cos(a),
          );
        });
        camera.position.set(
          0.55 * Math.sin(angle),
          0.36 + Math.sin(angle),
          8.15 - 1.34 * (1 - Math.cos(angle)),
        );
        camera.lookAt(0, 0, 0);
        r.render(s, camera);
        return r.domElement.toDataURL("image/jpeg", 0.94).split(",")[1];
      };
    });
    const covers = await p.evaluate(() => window.covers);
    covers.forEach((v, i) =>
      fs.writeFileSync(
        "public/study-" + i + ".webp",
        Buffer.from(v.split(",")[1], "base64"),
      ),
    );
    const proc = spawn(
      require("@ffmpeg-installer/ffmpeg").path,
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        "24",
        "-i",
        "pipe:0",
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "19",
        "-movflags",
        "+faststart",
        "public/studio.mp4",
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    for (let n = 0; n < 288; n++) {
      const frame = Buffer.from(
        await p.evaluate((n) => window.frame(n), n),
        "base64",
      );
      if (n === 0) fs.writeFileSync("public/studio.jpg", frame);
      if (!proc.stdin.write(frame)) await once(proc.stdin, "drain");
    }
    proc.stdin.end();
    console.log(await once(proc, "close"));
  } finally {
    await b.close();
  }
})();
```

## Bookshelf background

This independent 10-second motion study uses procedurally drawn jacket textures on curved spines, a camera moving in a closed orbit and a traveling point light. Save the following renderer at test-results/media/shelf.cjs with the dependencies above. Run it from the project root to generate public/bookshelf.webp and public/bookshelf.mp4. The shipping MP4 uses an additional FFmpeg encode with -vf scale=1024:576 -an -c:v libx264 -crf 26 -movflags +faststart. Use a separate output file and check it before replacing the original. No reference footage or audio was used.

```js
const { chromium } = require("@playwright/test"),
  fs = require("node:fs"),
  { spawn } = require("node:child_process"),
  { once } = require("node:events"),
  path = require("node:path");
(async () => {
  const b = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader", "--allow-file-access-from-files"],
  });
  try {
    const p = await b.newPage();
    fs.writeFileSync(path.join(__dirname, "movie.html"), "<body></body>");
    await p.goto(
      require("node:url").pathToFileURL(path.join(__dirname, "movie.html"))
        .href,
    );
    await p.evaluate(async () => {
      const T = await import("./node_modules/three/build/three.module.js"),
        r = new T.WebGLRenderer({
          antialias: true,
          preserveDrawingBuffer: true,
        });
      r.setSize(1280, 720);
      const s = new T.Scene(),
        camera = new T.PerspectiveCamera(34, 16 / 9, 0.1, 100);
      s.background = new T.Color("#100c0a");
      s.add(new T.HemisphereLight(0xffeddb, 0x998476, 0.8));
      const light = new T.PointLight(0xffcb87, 65, 13, 2);
      s.add(light);
      let seed = 8923;
      function rand() {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      }
      function box(x, y, z, w, h, d, color) {
        const o = new T.Mesh(
          new T.BoxGeometry(w, h, d),
          new T.MeshStandardMaterial({ color }),
        );
        o.position.set(x, y, z);
        s.add(o);
      }
      const palette = [
        "#3b2420",
        "#40515c",
        "#82442e",
        "#1c3841",
        "#6f2c29",
        "#554331",
        "#2b4a43",
        "#614238",
        "#303746",
      ];
      const titles = [
        "THE   TIDE   LINE",
        "SALTWATER   LETTERS",
        "WEST   OF   DAWN",
        "GOLDEN   HOUR",
        "A   QUIET   WINTER",
        "EMBER   &   ASH",
        "NOTES   ON   LIGHT",
        "A   DISTANT   SHORE",
        "THE   HIDDEN   SKY",
      ];
      for (let row = -1; row <= 1; row++) {
        const bottom = row * 3.7 - 1.6;
        box(0, bottom - 0.1, -0.6, 22, 0.2, 2.1, 0x593825);
        box(0, bottom - 0.04, 0.46, 22, 0.032, 0.02, 0x896340);
        for (let x = -8; x < 8;) {
          const w = 0.33 + rand() * 0.49,
            h = 2.48 + rand() * 0.89,
            z = 0.05 + rand() * 0.27,
            base = palette[Math.floor(rand() * palette.length)];
          const c = document.createElement("canvas");
          c.width = 160;
          c.height = 800;
          const g = c.getContext("2d");
          g.fillStyle = base;
          g.fillRect(0, 0, 160, 800);
          for (let i = 0; i < 22000; i++) {
            g.fillStyle = i % 2 ? "#fff1" : "#0002";
            g.fillRect(rand() * 160, rand() * 800, 1, 2);
          }
          const foil = rand() > 0.22 ? "#e8b86d" : "#c39a59";
          g.fillStyle = foil;
          g.strokeStyle = foil;
          g.lineWidth = 2;
          const band = 42 + rand() * 44;
          for (let y of [band, 800 - band]) {
            g.fillRect(0, y, 160, 5);
            g.fillRect(0, y + 12, 160, 1.8);
          }
          if (rand() > 0.48) {
            g.strokeRect(13, band + 29, 134, 735 - 2 * band);
            g.strokeRect(20, band + 36, 120, 721 - 2 * band);
          }
          g.save();
          g.translate(80, 350);
          g.rotate(Math.PI / 2);
          g.textAlign = "center";
          g.font = "bold 36px Georgia";
          g.fillText(titles[Math.floor(rand() * titles.length)], 0, 11, 333);
          g.restore();
          g.translate(80, 604);
          for (let j = 0; j < 8; j++) {
            g.rotate(Math.PI / 4);
            g.beginPath();
            g.ellipse(0, 15, 7, 20, 0, 0, 7);
            g.stroke();
          }
          g.resetTransform();
          g.font = "22px Georgia";
          g.textAlign = "center";
          g.fillText(
            ["I", "II", "III", "IV", "V"][Math.floor(rand() * 5)],
            80,
            681,
          );
          const gradient = g.createLinearGradient(0, 0, 160, 0);
          for (const [pos, col] of [
            [0, "#000c"],
            [0.15, "#0001"],
            [0.32, "#fff1"],
            [0.7, "#0001"],
            [1, "#000b"],
          ])
            gradient.addColorStop(pos, col);
          g.fillStyle = gradient;
          g.fillRect(0, 0, 160, 800);
          const ao = g.createLinearGradient(0, 0, 0, 800);
          ao.addColorStop(0, "#0006");
          ao.addColorStop(0.32, "#0000");
          ao.addColorStop(0.9, "#0000");
          ao.addColorStop(1, "#0009");
          g.fillStyle = ao;
          g.fillRect(0, 0, 160, 800);
          const texture = new T.CanvasTexture(c);
          texture.colorSpace = T.SRGBColorSpace;
          const geo = new T.PlaneGeometry(w, h, 14, 1),
            attr = geo.attributes.position;
          for (let i = 0; i < attr.count; i++)
            attr.setZ(i, 0.085 * (1 - ((attr.getX(i) * 2) / w) ** 2));
          geo.computeVertexNormals();
          const spine = new T.Mesh(
            geo,
            new T.MeshStandardMaterial({ map: texture, roughness: 0.55 }),
          );
          spine.position.set(x + w / 2, bottom + h / 2, z);
          s.add(spine);
          box(x + w / 2, bottom + h / 2, z - 0.71, w, h, 1.42, base);
          box(x + w / 2, bottom + h, z - 0.74, w * 0.85, 0.008, 1.27, 0xc2a67c);
          x += w + 0.012 + rand() * 0.037;
        }
      }
      window.frame = (n) => {
        const a = (n * Math.PI * 2) / 240;
        light.position.set(
          1.8 + 2 * Math.sin(a - 0.45),
          2.1 + 0.5 * Math.cos(a),
          2.5,
        );
        camera.position.set(
          -3.5 + 1.4 * Math.sin(a),
          0.85 + 0.29 * Math.sin(a),
          5.55 + 0.45 * Math.cos(a),
        );
        camera.lookAt(0.55 + 0.93 * Math.sin(a), 0.11 + 0.25 * Math.cos(a), 0);
        r.render(s, camera);
        return r.domElement.toDataURL("image/jpeg", 0.94).split(",")[1];
      };
    });
    const proc = spawn(
      require("@ffmpeg-installer/ffmpeg").path,
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        "24",
        "-i",
        "pipe:0",
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "23",
        "-preset",
        "fast",
        "-movflags",
        "+faststart",
        "public/bookshelf.mp4",
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    for (let n = 0; n < 240; n++) {
      const frame = Buffer.from(
        await p.evaluate((n) => window.frame(n), n),
        "base64",
      );
      if (n === 0)
        await require("sharp")(frame)
          .webp({ quality: 80 })
          .toFile("public/bookshelf.webp");
      if (!proc.stdin.write(frame)) await once(proc.stdin, "drain");
    }
    proc.stdin.end();
    console.log(await once(proc, "close"));
  } finally {
    await b.close();
  }
})();
```
