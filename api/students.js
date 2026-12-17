import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  const sql = neon(process.env.DATABASE_URL);

  try {
    // READ: Saare students fetch karein
    if (req.method === 'GET') {
      const rows = await sql`SELECT * FROM students ORDER BY id DESC`;
      return res.status(200).json(rows);
    }

    // CREATE: Naya student add karein
    if (req.method === 'POST') {
      const { roll_no, full_name, email, phone, gender, dob, department, semester, cgpa, address } = req.body;
      const result = await sql`
        INSERT INTO students (roll_no, full_name, email, phone, gender, dob, department, semester, cgpa, address)
        VALUES (${roll_no}, ${full_name}, ${email}, ${phone}, ${gender}, ${dob}, ${department}, ${semester}, ${cgpa}, ${address})
        RETURNING *
      `;
      return res.status(201).json(result[0]);
    }

    // UPDATE: Student edit karein
    if (req.method === 'PUT') {
      const { id, roll_no, full_name, email, phone, gender, dob, department, semester, cgpa, address } = req.body;
      const result = await sql`
        UPDATE students
        SET roll_no=${roll_no}, full_name=${full_name}, email=${email}, phone=${phone},
            gender=${gender}, dob=${dob}, department=${department}, semester=${semester},
            cgpa=${cgpa}, address=${address}
        WHERE id=${id}
        RETURNING *
      `;
      return res.status(200).json(result[0]);
    }

    // DELETE: Student delete karein
    if (req.method === 'DELETE') {
      const { id } = req.query;
      await sql`DELETE FROM students WHERE id=${id}`;
      return res.status(200).json({ message: 'Deleted successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}