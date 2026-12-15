import { prismaClient } from "../../index.js";

export const getSessions = async (req, res) => {
    const pageSize = parseInt(req.query.pageSize) || 10; // Default page size is 10
    const currentPage = parseInt(req.query.currentPage) || 1; // Default current page is 1
  try {
    const sessions = await prismaClient.$queryRaw`
      SELECT
        s.id,
        s.startedAt,
        s.endedAt,
        CAST(TIMESTAMPDIFF(MINUTE, s.startedAt, COALESCE(s.endedAt, CONVERT_TZ(NOW(), @@session.time_zone, '+00:00'))) AS FLOAT) AS totalMinutes,
        p.id AS personId,
        p.firstName,
        p.lastName,
        p.role,
        p.rfId,
        p.authorized
      FROM
        Session s
        JOIN Person p ON s.personId = p.id
     order by s.id desc
     LIMIT ${pageSize} OFFSET ${(currentPage - 1) * pageSize};
    `;

    
const totalCount = await prismaClient.$queryRaw`
SELECT  CAST(COUNT(*) as float) AS totalCount
FROM Session p;
`;

res.status(200).json({
    sessions,
    totalCount: totalCount[0].totalCount,
    currentPage,
    pageSize,
    totalPages: Math.ceil(totalCount[0].totalCount / pageSize),
    });  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};