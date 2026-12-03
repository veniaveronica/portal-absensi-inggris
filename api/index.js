// Backend ringan untuk Neon. Jalan di Vercel (folder /api) sebagai serverless function.
// Env yang dibutuhkan: DATABASE_URL, SECRET, SETUP_KEY
import { neon } from "@neondatabase/serverless";
import crypto from "node:crypto";

const sql = neon(process.env.DATABASE_URL);
const SECRET = process.env.SECRET;

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const mac = (s) => crypto.createHmac("sha256", SECRET).update(s).digest("base64url");
const sign = (p) => { const b = b64({ ...p, exp: Date.now() + 12 * 3600e3 }); return `${b}.${mac(b)}`; };
function verify(h = "") {
  const [b, m] = h.replace("Bearer ", "").split(".");
  if (!b || !m || mac(b) !== m) return null;
  const p = JSON.parse(Buffer.from(b, "base64url").toString());
  return p.exp > Date.now() ? p : null;
}
const hash = (pw, salt = crypto.randomBytes(16).toString("hex")) =>
  `${salt}:${crypto.scryptSync(pw, salt, 32).toString("hex")}`;
const check = (pw, stored) => {
  const [salt, h] = stored.split(":");
  return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(hash(pw, salt).split(":")[1]));
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method tidak diizinkan" });
  const { action, ...d } = req.body || {};
  const fail = (code, error) => res.status(code).json({ error });

  try {
    // --- tanpa login ---
    if (action === "login") {
      const [t] = await sql`select * from teachers where username = ${d.username}`;
      if (!t || !check(d.password, t.pass_hash)) return fail(401, "Nama pengguna atau kata sandi salah");
      return res.json({ token: sign({ id: t.id }), name: t.name });
    }
    if (action === "register") { // buat akun guru; dilindungi SETUP_KEY
      if (d.setupKey !== process.env.SETUP_KEY) return fail(403, "Kunci setup salah");
      await sql`insert into teachers (username, name, pass_hash) values (${d.username}, ${d.name}, ${hash(d.password)})`;
      return res.json({ ok: 1 });
    }

    // --- wajib login ---
    if (!verify(req.headers.authorization)) return fail(401, "Silakan login kembali");

    switch (action) {
      case "students":
        return res.json(await sql`select id, name, class from students
          where (${d.class || ""} = '' or class = ${d.class || ""}) order by name`);
      case "addStudent":
        await sql`insert into students (name, class) values (${d.name}, ${d.class})`;
        return res.json({ ok: 1 });
      case "delStudent":
        await sql`delete from students where id = ${d.id}`;
        return res.json({ ok: 1 });
      case "clearStudents":
        await sql`delete from students`;
        return res.json({ ok: 1 });
      case "getAtt": {
        const rows = await sql`select student_id, status, coalesce(note, '') as note from attendance where date = ${d.date}`;
        return res.json(Object.fromEntries(rows.map((r) => [r.student_id, { status: r.status, note: r.note }])));
      }
      case "saveAtt":
        for (const r of d.records) {
          const noteVal = String(r.note || "").trim();
          await sql`insert into attendance (student_id, date, status, note)
            values (${r.student_id}, ${d.date}, ${r.status}, ${noteVal})
            on conflict (student_id, date) do update set status = excluded.status, note = excluded.note`;
        }
        return res.json({ ok: 1 });
      case "recap":
        return res.json(await sql`
          select s.id, s.name, s.class,
            count(*) filter (where a.status = 'H')::int as "H",
            count(*) filter (where a.status = 'I')::int as "I",
            count(*) filter (where a.status = 'S')::int as "S",
            count(*) filter (where a.status = 'A')::int as "A",
            coalesce(
              array_agg(to_char(a.date, 'DD') || ': ' || a.note || ' (' || a.status || ')')
              filter (where a.note is not null and a.note <> ''),
              '{}'
            ) as notes
          from students s
          left join attendance a on a.student_id = s.id and to_char(a.date, 'YYYY-MM') = ${d.month}
          where (${d.class || ""} = '' or s.class = ${d.class || ""})
          group by s.id order by s.name`);
      default:
        return fail(400, "Aksi tidak dikenal");
    }
  } catch (e) {
    console.error(e);
    return fail(500, "Kesalahan server");
  }
}
