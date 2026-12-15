import { prismaClient } from "../../index.js";

export const zeroNotification = async (req, res) => {
  try {
    // Find an existing record in the Notificationsnum model
    const existingRecord = await prismaClient.notificationsnum.findFirst();

    if (existingRecord) {
      // If a record exists, update the number field to 0
      const updatedRecord = await prismaClient.notificationsnum.update({
        where: {
          id: existingRecord.id,
        },
        data: {
          number: 0,
        },
      });

      res.status(200).json(updatedRecord);
    } else {
      // If no record exists, create a new record with number set to 0
      const newRecord = await prismaClient.notificationsnum.create({
        data: {
          number: 0,
        },
      });

      res.status(201).json(newRecord);
    }
  } catch (error) {
    console.error("Error updating or creating Notificationsnum:", error);
    res.status(500).json({ error: "Failed to update or create Notificationsnum" });
  }
};