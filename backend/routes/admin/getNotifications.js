import { prismaClient } from "../../index.js";

export const getNotifications = async (req, res) => {
  const pageSize = parseInt(req.query.pageSize) || 10; // Default page size is 10
  const currentPage = parseInt(req.query.currentPage) || 1; // Default current page is 1

  try {
    const notifications = await prismaClient.$queryRaw`
      SELECT
      n.id,
      n.rfId,
      n.createdAt,
      n.status
            FROM
        Notification n
      ORDER BY n.id desc
      LIMIT ${pageSize} OFFSET ${(currentPage - 1) * pageSize};
    `;

const totalCount = await prismaClient.$queryRaw`
SELECT  CAST(COUNT(*) as float) AS totalCount
FROM Notification n;
`;

res.status(200).json({
notifications,
totalCount: totalCount[0].totalCount,
currentPage,
pageSize,
totalPages: Math.ceil(totalCount[0].totalCount / pageSize),
});
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};





