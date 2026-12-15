import { prismaClient } from "../../index.js";

export const getPerson = async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const person = await prismaClient.$queryRaw`
      SELECT
        p.id,
        p.firstName,
        p.lastName,
        p.role,
        p.rfId,
        p.authorized,
        SUM(TIMESTAMPDIFF(MINUTE, s.startedAt, COALESCE(s.endedAt, CONVERT_TZ(NOW(), @@session.time_zone, '+00:00')))) AS totalMinutes
      FROM
        Person p
        LEFT JOIN Session s ON p.id = s.personId
      WHERE
        p.id = ${id}
      GROUP BY
        p.id
    `;

    const sessions = await prismaClient.$queryRaw`
    SELECT
      s.id,
      s.startedAt,
      s.endedAt,
      CAST(TIMESTAMPDIFF(MINUTE, s.startedAt, COALESCE(s.endedAt, CONVERT_TZ(NOW(), @@session.time_zone, '+00:00'))) AS FLOAT) AS totalMinutes
      FROM Session s
    WHERE
      s.personId = ${id}
 
  `;


    if (!person.length) {
      return res.status(404).json({ error: 'Person not found' });
    }

    res.status(200).json({
      person: person[0],
      sessions
    }
    ); // Assuming there is only one matching person
  } catch (error) {
    console.error('Error fetching person:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};