import { prismaClient } from "../../index.js";

export const getNotificationsNum = async (req, res) => {

  try {
    const notificationsNum = await prismaClient.$queryRaw`
      SELECT
     n.number
            FROM
        Notificationsnum n
    `;


res.status(200).json({
notificationsNum
});
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};





