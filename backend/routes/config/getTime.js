import { prismaClient } from "../../index.js";
import { startOfDay, endOfDay, addHours, format, subDays, subHours, addMinutes } from 'date-fns';

export const getTimeData = async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = addHours(startOfDay(today), 7); // Set start of day to 06:00
    const maxStartOfToday = addMinutes(startOfDay(today), 9 * 60 + 30); // Set start of day to 09:00
    const endOfToday = addHours(endOfDay(today), 16); // Set end of day to 04:00 on the next day

    const result = await prismaClient.$queryRaw`SELECT NOW();`;

    res.status(200).json({ result,today, startOfToday, maxStartOfToday, endOfToday });

  } catch (error) {
    console.error("Error fetching time data:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

