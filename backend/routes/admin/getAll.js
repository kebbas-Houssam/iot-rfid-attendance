import { prismaClient } from "../../index.js";

export const getAll = async (req, res) => {
  const pageSize = parseInt(req.query.pageSize) || 10; // Default page size is 10
  const currentPage = parseInt(req.query.currentPage) || 1; // Default current page is 1

  try {
    const persons = await prismaClient.$queryRaw`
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
      GROUP BY p.id
      ORDER BY p.id desc
      LIMIT ${pageSize} OFFSET ${(currentPage - 1) * pageSize};
    `;

const totalCount = await prismaClient.$queryRaw`
SELECT  CAST(COUNT(*) as float) AS totalCount
FROM Person p;
`;

res.status(200).json({
persons,
totalCount: totalCount[0].totalCount,
currentPage,
pageSize,
totalPages: Math.ceil(totalCount[0].totalCount / pageSize),
});
  } catch (error) {
    console.error('Error fetching persons:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};





