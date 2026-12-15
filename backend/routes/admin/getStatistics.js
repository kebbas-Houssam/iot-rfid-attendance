import { prismaClient } from "../../index.js";
import { startOfDay, endOfDay, addHours, format, subDays, subHours, addMinutes } from 'date-fns';

export const getDashboardData = async (req, res) => {
    try {
        // Calculate total members
        const totalMembers = await prismaClient.person.count();

        // Calculate arrived late for today
        const today = new Date();
        const startOfToday = addHours(startOfDay(today), 7-1); // Set start of day to 06:00
        const maxStartOfToday = addMinutes(startOfDay(today), (9-1)*60 +30); // Set start of day to 09:00
        const endOfToday = addHours(endOfDay(today), 16-1); // Set end of day to 04:00 on the next day

        const lateCount = await prismaClient.$queryRaw`
  SELECT CAST(COUNT(DISTINCT s.personId)as float) AS lateArrivalsCount
    FROM Session s
    JOIN Person p ON s.personId = p.id
    WHERE s.startedAt >= ${maxStartOfToday.toISOString()}
      AND s.startedAt <= ${endOfToday.toISOString()}
      ;
  `;

        // Calculate arrived on time for today
        const onTimeCount = await prismaClient.$queryRaw`
        SELECT CAST(COUNT(DISTINCT s.personId)as float) AS onArrivalsCount
          FROM Session s
          JOIN Person p ON s.personId = p.id
          WHERE s.startedAt >= ${startOfToday.toISOString()}
            AND s.startedAt <= ${maxStartOfToday.toISOString()};
        `;

        // Calculate absent for today
        const absentCount = totalMembers - (lateCount[0].lateArrivalsCount + onTimeCount[0].onArrivalsCount);

        // Calculate weekly attendance
        const weeklyAttendance = [];

        for (let i = 0; i < 7; i++) {
            const day = subDays(today, i);
            const dayStart = addHours(startOfDay(day), 7 - 1);
            const dayEnd = addHours(startOfDay(day), 16 -1);
        
            const result = await prismaClient.$queryRaw`
              SELECT CAST(COUNT(DISTINCT personId) as FLOAT)as count 
              FROM Session s
              WHERE s.startedAt >= ${dayStart.toISOString()} 
              AND  s.startedAt <= ${dayEnd.toISOString()};
            `;
        
            const count = result[0].count;
        
            weeklyAttendance.unshift({
              date: format(day, 'yyyy-MM-dd'),
              count,
            });
          }





        // for (let i = 0; i < 7; i++) {
        //     const day = subDays(today, i);
        //     const dayStart = addHours(startOfDay(day), 7-1);
        //     const dayEnd = addHours(endOfDay(day), 16-1);

        //     const sessions = await prismaClient.session.findMany({
        //         where: {
        //             startedAt: {
        //                 gte: dayStart,
        //                 lte: dayEnd,
        //             },
        //         },
        //         select: {
        //             personId: true,
        //         },
        //     });

        //     // Count distinct persons for each day
        //     const distinctPersons = new Set(sessions.map(session => session.personId));
        //     const count = distinctPersons.size;

        //     weeklyAttendance.unshift({
        //         date: format(day, 'yyyy-MM-dd'),
        //         count,
        //     });
        // }

        res.json({
            totalMembers,
            arrivedLateToday: lateCount[0].lateArrivalsCount,
            arrivedOnTimeToday: onTimeCount[0].onArrivalsCount,
            absentToday: absentCount,
            weeklyAttendance,
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
